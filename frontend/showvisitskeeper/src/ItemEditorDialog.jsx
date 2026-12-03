import React, {useEffect, useState} from 'react';
import {Box, Button, Dialog, IconButton, MenuItem, Stack, TextField, Typography} from '@mui/material';
import {XIcon} from 'lucide-react';
import ItemSelect from './ItemSelect';
import {fetchCompositions, fetchItem, fetchProductions, fetchSearch} from './util';

const searchPersons = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
const searchVenues = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
const searchCompositionsType = (term, page, pageSize, kindItems) => fetchSearch(term, page, pageSize, kindItems);
const searchCompositions = (term, page, pageSize) => fetchCompositions({page, pageSize}).then((res) => ({
    ...res,
    content: (res?.content || []).filter((c) => (c?.name || c?.displayName || '').toLowerCase().includes((term || '').toLowerCase())),
}));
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

const todayIso = () => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const initialFormFor = (kind, item) => {
    switch (kind) {
        case 'person':
            return {
                type: item?.type || 'COMPOSER',
                shortName: item?.shortName || '',
                fullName: item?.fullName || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'venue':
            return {
                shortName: item?.shortName || '',
                fullName: item?.fullName || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'composition_type':
            return {
                value: item?.value || item?.shortName || '',
                shortName: item?.shortName || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'composition':
            return {
                name: item?.name || '',
                fullName: item?.fullName || '',
                type: item?.type || null,
                composers: item?.composers || [],
                avatarUrl: item?.avatarUrl || '',
            };
        case 'production':
            return {
                composition: item?.composition || null,
                directors: item?.directors || [],
                notes: item?.notes || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'visit':
            return {
                date: item?.date || '',
                venue: item?.venue || null,
                conductor: item?.conductor || null,
                productions: item?.productions || [],
                attendees: item?.attendees || [],
                artists: item?.artists || [],
                ticketPrice: item?.ticketPrice ?? '',
                notes: item?.notes || '',
            };
        default:
            return {};
    }
};

const ItemEditorDialog = ({open, kind, item, currentUser, onClose, onSave}) => {
    const [form, setForm] = useState(() => initialFormFor(kind, item));

    useEffect(() => {
        if (!open) {
            return;
        }
        const next = initialFormFor(kind, item);
        if (kind === 'visit' && !item?.id) {
            next.date = next.date || todayIso();
        }
        setForm(next);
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

    const buildPayload = (form) => {
        switch (kind) {
            case 'person':
                return {
                    type: form.type,
                    shortName: form.shortName,
                    fullName: form.fullName,
                    avatarUrl: form.avatarUrl,
                };
            case 'venue':
                return {
                    shortName: form.shortName,
                    fullName: form.fullName,
                    avatarUrl: form.avatarUrl,
                };
            case 'composition_type':
                return {
                    value: form.value,
                    shortName: form.shortName,
                    avatarUrl: form.avatarUrl,
                };
            case 'composition':
                return {
                    name: form.name,
                    fullName: form.fullName,
                    typeId: form.type ? form.type.id : null,
                    composerIds: (form.composers || []).map(p => p?.id),
                    avatarUrl: form.avatarUrl,
                };
            case 'production':
                return {
                    compositionId: form.composition ? form.composition.id : null,
                    directorIds: (form.directors || []).map(p => p?.id),
                    notes: form.notes,
                    avatarUrl: form.avatarUrl,
                };
            case 'visit':
                return {
                    date: form.date || null,
                    venueId: form.venue ? form.venue.id : null,
                    conductorId: form.conductor ? form.conductor.id : null,
                    productionIds: (form.productions || []).map(p => p?.id),
                    attendeeIds: (form.attendees || []).map(p => p?.id),
                    artistIds: (form.artists || []).map(p => p?.id),
                    ticketPrice: form.ticketPrice === '' ? null : form.ticketPrice,
                    notes: form.notes,
                };
            default:
                return {};
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const payload = buildPayload(form);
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
                                    onChange={(e) => setField('shortName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Полное имя"
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Ссылка на аватар"
                                    value={form.avatarUrl}
                                    onChange={(e) => setField('avatarUrl', e.target.value)}
                                    fullWidth
                                />
                            </>
                        )}
                        {isVenue && (
                            <>
                                <TextField
                                    required
                                    label="Короткое имя"
                                    value={form.shortName}
                                    onChange={(e) => setField('shortName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Полное имя"
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Ссылка на аватар"
                                    value={form.avatarUrl}
                                    onChange={(e) => setField('avatarUrl', e.target.value)}
                                    fullWidth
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
                                    fullWidth
                                />
                                <TextField
                                    label="Короткое имя"
                                    value={form.shortName}
                                    onChange={(e) => setField('shortName', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Ссылка на аватар"
                                    value={form.avatarUrl}
                                    onChange={(e) => setField('avatarUrl', e.target.value)}
                                    fullWidth
                                />
                            </>
                        )}
                        {isComposition && (
                            <>
                                <TextField
                                    required
                                    label="Название"
                                    value={form.name}
                                    onChange={(e) => setField('name', e.target.value)}
                                    fullWidth
                                />
                                <TextField
                                    label="Полное название"
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    fullWidth
                                />
                                <ItemSelect
                                    label="Тип"
                                    kind="composition_type"
                                    selectedItems={form.type ? [form.type] : []}
                                    onChange={(items) => setField('type', items[0] || null)}
                                    multiple={false}
                                    fetchItems={searchCompositionsType}
                                />
                                <ItemSelect
                                    label="Композиторы"
                                    kind="person"
                                    selectedItems={form.composers}
                                    onChange={(items) => setField('composers', items)}
                                    multiple
                                    fetchItems={searchPersons}
                                />
                                <TextField
                                    label="Ссылка на аватар"
                                    value={form.avatarUrl}
                                    onChange={(e) => setField('avatarUrl', e.target.value)}
                                    fullWidth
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
                                />
                                <ItemSelect
                                    label="Режиссёры"
                                    kind="person"
                                    selectedItems={form.directors}
                                    onChange={(items) => setField('directors', items)}
                                    multiple
                                    fetchItems={searchPersons}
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
                                <TextField
                                    label="Ссылка на аватар"
                                    value={form.avatarUrl}
                                    onChange={(e) => setField('avatarUrl', e.target.value)}
                                    fullWidth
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
                                />
                                <ItemSelect
                                    label="Дирижёр"
                                    kind="person"
                                    selectedItems={form.conductor ? [form.conductor] : []}
                                    onChange={(items) => setField('conductor', items[0] || null)}
                                    multiple={false}
                                    fetchItems={searchPersons}
                                />
                                <ItemSelect
                                    label="Произведения"
                                    kind="production"
                                    selectedItems={form.productions}
                                    onChange={(items) => setField('productions', items)}
                                    multiple
                                    fetchItems={searchProductions}
                                />
                                <ItemSelect
                                    label="Посетители"
                                    kind="person"
                                    selectedItems={form.attendees}
                                    onChange={(items) => setField('attendees', items)}
                                    multiple
                                    fetchItems={searchPersons}
                                />
                                <ItemSelect
                                    label="Артисты"
                                    kind="person"
                                    selectedItems={form.artists}
                                    onChange={(items) => setField('artists', items)}
                                    multiple
                                    fetchItems={searchPersons}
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
                        <Box sx={{display: 'flex', gap: 2, justifyContent: 'flex-end'}}>
                            <Button onClick={onClose}>Отмена</Button>
                            <Button variant="contained" type="submit">Сохранить</Button>
                        </Box>
                    </Stack>
                </Box>
            </Box>
        </Dialog>
    );
};

export default ItemEditorDialog;
