import React, {useEffect, useState} from 'react';
import {Alert, Box, Button, Dialog, IconButton, MenuItem, Stack, TextField, Typography} from '@mui/material';
import {XIcon} from 'lucide-react';
import ItemSelect from './ItemSelect';
import ImageField from './ImageField';
import {createAndFetchItem, fetchItem, fetchProductions, fetchSearch} from './util';
import {initialFormFor, buildPayloadForKind, shortNameFromFullName} from './itemForm';

// re-export для обратной совместимости
export {initialFormFor, buildPayloadForKind};

const searchPersons = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
const searchVenues = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
const searchCompositionsType = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
// Поиск произведений идёт на сервере: /search/json с item_types_order=COMPOSITION.
// Локальная фильтрация одной страницы не находила свежесозданные произведения
// и не учитывала полное название (fullName).
const searchCompositions = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
const searchProductions = (term, page, pageSize) => fetchProductions({page, pageSize, s: term});

const ATTENDEE_DEFAULT_TYPES = ['FAMILY', 'OTHER'];

// Многострочное поле «Заметка»: минимум 5 строк, до 64 строк, дальше внутренний вертикальный скролл, без ручного изменения размера.
// `maxRows={64}` ограничивает высоту, поэтому пересчёт MUI `TextareaAutosize` стабилен; `overflowY:auto !important` включает внутренний скролл.
const MULTILINE_SCROLL_SX = {
    '& .MuiInputBase-root': {overflowY: 'auto'},
    '& textarea': {
        overflowY: 'auto !important',
        overflowX: 'hidden',
        resize: 'none',
    },
};

const SHORT_NAME_CONFIG_BY_KIND = {
    person: {shortNameField: 'shortName', fullNameField: 'fullName'},
    venue: {shortNameField: 'shortName', fullNameField: 'fullName'},
    composition_type: {shortNameField: 'shortName', fullNameField: 'value'},
    composition: {shortNameField: 'name', fullNameField: 'fullName'},
};

function shortNameFieldForKind(kind) {
    return SHORT_NAME_CONFIG_BY_KIND[kind]?.shortNameField || 'shortName';
}

const todayIso = () => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const ItemEditorDialog = ({open, kind, item, currentUser, onClose, onSave, onMerge, onCreateEntity = createAndFetchItem, error}) => {
    const [form, setForm] = useState(() => initialFormFor(kind, item));
    const [shortNameUserSet, setShortNameUserSet] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }
        const next = initialFormFor(kind, item);
        if (kind === 'visit' && !item?.id) {
            next.date = next.date || todayIso();
        }
        setForm(next);
        const shortNameField = shortNameFieldForKind(kind);
        setShortNameUserSet(Boolean(String(next[shortNameField] ?? '').trim()));
    }, [open, kind, item]);

    useEffect(() => {
        if (!open || kind !== 'visit' || item?.id) {
            return;
        }
        const personId = currentUser?.personId;
        if (!personId) {
            return;
        }
        let cancelled = false;
        fetchItem(personId, 'person')
            .then((person) => {
                if (cancelled || !person?.id) {
                    return;
                }
                if (!ATTENDEE_DEFAULT_TYPES.includes(person.type)) {
                    return;
                }
                setForm((prev) => {
                    const attendees = prev.attendees || [];
                    if (attendees.some((attendee) => attendee?.id === person.id)) {
                        return prev;
                    }
                    return {...prev, attendees: [...attendees, person]};
                });
            })
            .catch(() => {
            });
        return () => {
            cancelled = true;
        };
    }, [open, kind, item?.id, currentUser?.personId]);

    const setField = (field, value) => {
        setForm((prev) => ({...prev, [field]: value}));
    };

    const handleFullNameBlur = () => {
        const config = SHORT_NAME_CONFIG_BY_KIND[kind];
        if (!config || shortNameUserSet) return;
        setForm((prev) => ({
            ...prev,
            [config.shortNameField]: shortNameFromFullName(prev[config.fullNameField]),
        }));
    };

    const setShortNameField = (field, value) => {
        setShortNameUserSet(true);
        setField(field, value);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        // Диалог создания может быть вложен в другую форму через портал;
        // React-событие submit всплывает по дереву компонентов, не по DOM.
        event.stopPropagation();
        const payload = buildPayloadForKind(kind, form);
        const saved = await onSave(payload);
        if (saved) {
            onClose();
        }
    };

    const isVisit = kind === 'visit';
    const isPerson = kind === 'person';
    const isVenue = kind === 'venue';
    const isCompositionType = kind === 'composition_type';
    const isComposition = kind === 'composition';
    const isProduction = kind === 'production';

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <Box sx={{p: {xs: 1, sm: 2}, maxHeight: '90vh', overflow: 'auto'}}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb: 2}}>
                    <Typography variant="h6">
                        {item?.id ? 'Редактирование' : 'Создание'} {{
                            person: 'человека',
                            venue: 'площадки',
                            composition_type: 'типа произведения',
                            composition: 'произведения',
                            production: 'постановки',
                            visit: 'визита',
                        }[kind]}
                    </Typography>
                    <IconButton onClick={onClose}>
                        <XIcon/>
                    </IconButton>
                </Stack>
                {error ? <Alert severity="error" sx={{mb: 2}}>{error}</Alert> : null}
                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                        {isPerson && (
                            <>
                                <TextField
                                    required
                                    select
                                    label="Тип"
                                    value={form.type}
                                    onChange={(e) => setField('type', e.target.value)}
                                    fullWidth
                                >
                                    <MenuItem value="COMPOSER">Композитор</MenuItem>
                                    <MenuItem value="CONDUCTOR">Дирижёр</MenuItem>
                                    <MenuItem value="ACTOR">Артист</MenuItem>
                                    <MenuItem value="DIRECTOR">Режиссёр</MenuItem>
                                    <MenuItem value="FAMILY">Семья</MenuItem>
                                    <MenuItem value="OTHER">Компания</MenuItem>
                                </TextField>
                                <TextField
                                    label="Короткое имя"
                                    value={form.shortName}
                                    onChange={(e) => setShortNameField('shortName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Полное имя"
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    onBlur={handleFullNameBlur}
                                    fullWidth
                                />
                                <ImageField
                                    kind="person"
                                    label="Картинка"
                                    value={form.avatarUrl}
                                    onChange={(value) => setField('avatarUrl', value)}
                                />
                            </>
                        )}
                        {isVenue && (
                            <>
                                <TextField
                                    required
                                    label="Короткое имя"
                                    value={form.shortName}
                                    onChange={(e) => setShortNameField('shortName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Полное имя"
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    onBlur={handleFullNameBlur}
                                    fullWidth
                                />
                                <ImageField
                                    kind="venue"
                                    label="Картинка"
                                    value={form.avatarUrl}
                                    onChange={(value) => setField('avatarUrl', value)}
                                />
                            </>
                        )}
                        {isCompositionType && (
                            <>
                                <TextField
                                    required
                                    label="Значение"
                                    value={form.value}
                                    onChange={(e) => setField('value', e.target.value)}
                                    onBlur={handleFullNameBlur}
                                    fullWidth
                                />
                                <TextField
                                    label="Короткое имя"
                                    value={form.shortName}
                                    onChange={(e) => setShortNameField('shortName', e.target.value)}
                                    fullWidth
                                />
                                <ImageField
                                    kind="composition_type"
                                    label="Картинка"
                                    value={form.avatarUrl}
                                    onChange={(value) => setField('avatarUrl', value)}
                                />
                            </>
                        )}
                        {isComposition && (
                            <>
                                <TextField
                                    required
                                    label="Название"
                                    value={form.name}
                                    onChange={(e) => setShortNameField('name', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Полное название"
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    onBlur={handleFullNameBlur}
                                    fullWidth
                                />
                                <ItemSelect
                                    label="Тип"
                                    kind="composition_type"
                                    selectedItems={form.type ? [form.type] : []}
                                    onChange={(items) => setField('type', items[0] || null)}
                                    multiple={false}
                                    fetchItems={searchCompositionsType}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ItemSelect
                                    label="Композиторы"
                                    kind="person"
                                    selectedItems={form.composers}
                                    onChange={(items) => setField('composers', items)}
                                    multiple
                                    fetchItems={searchPersons}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ImageField
                                    kind="composition"
                                    label="Картинка"
                                    value={form.avatarUrl}
                                    onChange={(value) => setField('avatarUrl', value)}
                                />
                            </>
                        )}
                        {isProduction && (
                            <>
                                <ItemSelect
                                    label="Произведение"
                                    kind="composition"
                                    selectedItems={form.composition ? [form.composition] : []}
                                    onChange={(items) => setField('composition', items[0] || null)}
                                    multiple={false}
                                    fetchItems={searchCompositions}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ItemSelect
                                    label="Режиссёры"
                                    kind="person"
                                    selectedItems={form.directors}
                                    onChange={(items) => setField('directors', items)}
                                    multiple
                                    fetchItems={searchPersons}
                                    onCreateEntity={onCreateEntity}
                                />
                                <TextField
                                    label="Заметка"
                                    value={form.notes}
                                    onChange={(e) => setField('notes', e.target.value)}
                                    fullWidth
                                    multiline
                                    minRows={5}
                                    maxRows={64}
                                    inputProps={{multiline: 'true'}}
                                    sx={MULTILINE_SCROLL_SX}
                                />
                                <ImageField
                                    kind="production"
                                    label="Картинка"
                                    value={form.avatarUrl}
                                    onChange={(value) => setField('avatarUrl', value)}
                                />
                            </>
                        )}
                        {isVisit && (
                            <>
                                <TextField
                                    required
                                    label="Дата"
                                    type="date"
                                    value={form.date}
                                    onChange={(e) => setField('date', e.target.value)}
                                    fullWidth
                                />
                                <ItemSelect
                                    label="Площадка"
                                    kind="venue"
                                    selectedItems={form.venue ? [form.venue] : []}
                                    onChange={(items) => setField('venue', items[0] || null)}
                                    multiple={false}
                                    fetchItems={searchVenues}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ItemSelect
                                    label="Дирижёр"
                                    kind="person"
                                    selectedItems={form.conductor ? [form.conductor] : []}
                                    onChange={(items) => setField('conductor', items[0] || null)}
                                    multiple={false}
                                    fetchItems={searchPersons}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ItemSelect
                                    label="Произведения"
                                    kind="production"
                                    selectedItems={form.productions}
                                    onChange={(items) => setField('productions', items)}
                                    multiple
                                    fetchItems={searchProductions}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ItemSelect
                                    label="Посетители"
                                    kind="person"
                                    selectedItems={form.attendees}
                                    onChange={(items) => setField('attendees', items)}
                                    multiple
                                    fetchItems={searchPersons}
                                    onCreateEntity={onCreateEntity}
                                />
                                <ItemSelect
                                    label="Артисты"
                                    kind="person"
                                    selectedItems={form.artists}
                                    onChange={(items) => setField('artists', items)}
                                    multiple
                                    fetchItems={searchPersons}
                                    onCreateEntity={onCreateEntity}
                                />
                                <TextField
                                    label="Цена билета"
                                    type="number"
                                    step="0.01"
                                    value={form.ticketPrice}
                                    onChange={(e) => setField('ticketPrice', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Заметка"
                                    value={form.notes}
                                    onChange={(e) => setField('notes', e.target.value)}
                                    fullWidth
                                    multiline
                                    minRows={5}
                                    maxRows={64}
                                    inputProps={{multiline: 'true'}}
                                    sx={MULTILINE_SCROLL_SX}
                                />
                            </>
                        )}
                        <Box sx={{display: 'flex', gap: 2, justifyContent: 'space-between', flexWrap: 'wrap'}}>
                            {item?.id && onMerge ? (
                                <Button onClick={onMerge}>
                                    Слияние
                                </Button>
                            ) : <span/>}
                            <Box sx={{display: 'flex', gap: 2, ml: 'auto'}}>
                                <Button onClick={onClose}>Отмена</Button>
                                <Button variant="contained" type="submit">Сохранить</Button>
                            </Box>
                        </Box>
                    </Stack>
                </Box>
            </Box>
        </Dialog>
    );
};

export default ItemEditorDialog;
