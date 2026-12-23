import React, {useCallback, useEffect, useState} from 'react';
import {
    Alert,
    Box,
    Chip,
    Dialog,
    FormControl,
    FormLabel,
    IconButton,
    Snackbar,
    Stack,
    TextField,
    Tooltip,
    debounce,
    InputAdornment,
} from '@mui/material';
import {CheckIcon, PlusIcon, SearchIcon, Trash2Icon, XIcon} from 'lucide-react';
import GridView from './GridView';
import ItemEditorDialog from './ItemEditorDialog';
import {createAndFetchItem, fetchItem, fetchSearch} from './util';
import {itemName} from './ItemViewUtil';

// `kind` -> EntityType для серверной фильтрации `item_types_order` на `/search/json`
const kindToEntityType = (kind) => (kind ? String(kind).toUpperCase() : undefined);

const TOAST_DURATION_MS = 2000;
const SELECTED_ROW_CLASS = 'item-select-row-selected';

const sameId = (a, b) => String(a) === String(b);

const ItemSelect = ({label, kind, selectedItems, onChange, fetchItems, multiple, onCreateEntity}) => {
    const selected = Array.isArray(selectedItems) ? selectedItems : [];
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [term, setTerm] = useState('');
    // Черновик выбора внутри диалога; применяется по «Закрыть и применить», откатывается по «Закрыть и отменить».
    const [draft, setDraft] = useState([]);
    // Короткое всплывающее уведомление: {key, action: 'added'|'removed'}
    const [toast, setToast] = useState(null);
    // Форма создания новой связанной сущности по кнопке «+».
    const [createOpen, setCreateOpen] = useState(false);
    const [createError, setCreateError] = useState(null);
    // Инкремент после создания сущности, чтобы обновить список результатов поиска.
    const [searchVersion, setSearchVersion] = useState(0);

    const handleSearch = useCallback(
        debounce((value) => {
            setTerm(value)
        }, 300),
        [],
    );

    useEffect(() => {
        handleSearch(inputValue)
    }, [inputValue, handleSearch])

    const showToast = useCallback((action) => {
        setToast({key: Date.now(), action});
    }, []);

    const clearSearch = useCallback(() => {
        setInputValue('');
    }, []);

    const handleOpen = useCallback(() => {
        setInputValue('');
        setTerm('');
        setDraft(selected.filter(i => i).slice());
        setToast(null);
        setOpen(true);
    }, [selected]);

    // Закрытие без применения («Закрыть и отменить», крестик, Escape, клик вне окна).
    const handleCancel = useCallback(() => {
        setOpen(false);
        setToast(null);
    }, []);

    // Закрытие с применением выбранного набора к полю родительской сущности.
    // Сохранение в базу происходит только при завершении редактирования сохранением сущности.
    const handleApply = useCallback(() => {
        onChange(draft);
        setOpen(false);
        setToast(null);
    }, [draft, onChange]);

    const isDraftSelected = useCallback((id) => {
        if (id === undefined || id === null) return false;
        return draft.some(i => sameId(i?.id, id));
    }, [draft]);

    // Клик по сущности переключает выбор: добавляет, если ещё не добавлена, удаляет, если уже добавлена.
    // Удаление означает удаление из соответствующего поля родительской сущности в процессе редактирования, не из базы.
    const handleItemClick = useCallback((id, type) => {
        fetchItem(id, type)
            .then(item => {
                if (!item) return;
                const itemId = item?.id ?? id;
                const exists = draft.some(i => sameId(i?.id, itemId));
                if (multiple) {
                    setDraft(exists
                        ? draft.filter(i => !sameId(i?.id, itemId))
                        : [...draft.filter(i => !sameId(i?.id, itemId)), item]);
                } else {
                    setDraft(exists ? [] : [item]);
                }
                showToast(exists ? 'removed' : 'added');
            })
            .catch(() => {
            });
    }, [multiple, draft, showToast]);

    const handleRemove = useCallback((id) => {
        if (multiple) {
            onChange(selected.filter(i => !sameId(i?.id, id)));
        }
    }, [multiple, selected, onChange]);

    const gridFetchItems = useCallback(async (page, pageSize) => {
        const kindItems = kind ? [kindToEntityType(kind)] : undefined;
        const res = await (fetchItems
            ? fetchItems(term, page, pageSize, kindItems)
            : fetchSearch(term, page, pageSize, kindItems));
        return {...res, content: res?.content || []};
    }, [kind, fetchItems, term, searchVersion]);

    const handleCreateOpen = useCallback(() => {
        setCreateError(null);
        setCreateOpen(true);
    }, []);

    const handleCreateClose = useCallback(() => {
        setCreateOpen(false);
        setCreateError(null);
    }, []);

    // Созданная сущность сразу считается выбранной в черновике этого окна поиска.
    const handleCreateSave = useCallback(async (payload) => {
        try {
            const created = await onCreateEntity(kind, payload);
            if (!created?.id) {
                setCreateError('Не удалось создать сущность');
                return null;
            }
            setDraft((prev) => (multiple
                ? [...prev.filter(i => !sameId(i?.id, created.id)), created]
                : [created]));
            setCreateError(null);
            setCreateOpen(false);
            setSearchVersion(v => v + 1);
            showToast('added');
            return created;
        } catch (e) {
            setCreateError('Не удалось создать сущность');
            return null;
        }
    }, [kind, multiple, onCreateEntity, showToast]);

    const gridColumns = [
        {
            field: '__selected',
            headerName: '',
            width: 48,
            sortable: false,
            filterable: false,
            renderCell: (params) => (isDraftSelected(params.row?.uuid ?? params.row?.id)
                ? <CheckIcon size={18}/>
                : null),
        },
        {field: 'searchResultName', headerName: 'Имя', width: 290},
        {field: 'translatedType', headerName: 'Тип', width: 100},
    ];

    return (
        <FormControl fullWidth>
            {label ? <FormLabel sx={{mb: 0.5}}>{label}</FormLabel> : null}
            <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap'}}>
                {selected.map((item) => (
                    <Box key={item?.id} sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor: 'action.hover',
                    }}>
                        <span>{itemName(item)}</span>
                        {multiple && (
                            <IconButton size="small" onClick={() => handleRemove(item?.id)} aria-label="remove">
                                <XIcon/>
                            </IconButton>
                        )}
                    </Box>
                ))}
                <IconButton size="small" onClick={handleOpen} aria-label={label}>
                    <SearchIcon/>
                </IconButton>
                {!multiple && (selected.length > 0) && (
                    <IconButton size="small" aria-label="clear" onClick={() => onChange([])}>
                        <XIcon/>
                    </IconButton>
                )}
            </Box>
            <Dialog open={open} onClose={handleCancel} fullWidth maxWidth="sm">
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}
                       sx={{px: 1, pt: 1, pb: 1}}>
                    {/* Слева сверху: закрыть и отменить. */}
                    <Tooltip title="Закрыть и отменить">
                        <IconButton onClick={handleCancel} aria-label="Закрыть и отменить">
                            <XIcon/>
                        </IconButton>
                    </Tooltip>
                    {/* Счётчик выбранных между кнопками: [X] Выбрано: N [✓]. */}
                    <Chip size="small" color="primary" variant="outlined"
                          label={`Выбрано: ${draft.length}`}
                          aria-label={`Выбрано: ${draft.length}`}/>
                    {/* Справа сверху: закрыть и применить. */}
                    <Tooltip title="Закрыть и применить">
                        <IconButton color="primary" onClick={handleApply} aria-label="Закрыть и применить">
                            <CheckIcon/>
                        </IconButton>
                    </Tooltip>
                </Stack>
                <Box sx={{height: 560, display: 'flex', flexDirection: 'column', px: 2}}>
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{mb: 1}}>
                        <TextField
                            autoFocus
                            type="text"
                            value={inputValue}
                            onChange={(e) => {
                                setInputValue(e.target.value);
                                handleSearch(e.target.value);
                            }}
                            label={`Поиск ${label}`}
                            placeholder={`Поиск ${label}`}
                            sx={{flexGrow: 1}}
                            InputProps={{
                                endAdornment: inputValue ? (
                                    <InputAdornment position="end">
                                        <IconButton
                                            size="small"
                                            type="button"
                                            aria-label="Очистить поиск"
                                            onClick={clearSearch}
                                            onMouseDown={(e) => e.preventDefault()}
                                        >
                                            <XIcon size={18}/>
                                        </IconButton>
                                    </InputAdornment>
                                ) : null,
                            }}
                        />
                        {onCreateEntity && (
                            <Tooltip title="Создать">
                                <IconButton aria-label="Создать" type="button" onClick={handleCreateOpen}>
                                    <PlusIcon/>
                                </IconButton>
                            </Tooltip>
                        )}
                    </Stack>
                    <Box sx={{flexGrow: 1, minHeight: 0, overflow: 'auto'}}>
                        <GridView
                            columns={gridColumns}
                            fetchItems={gridFetchItems}
                            itemsType={kind}
                            onItemClick={handleItemClick}
                            fetchItemsState={term}
                            showFirstLastPageButtons
                            getRowClassName={(params) => (isDraftSelected(params.row?.uuid ?? params.row?.id) ? SELECTED_ROW_CLASS : '')}
                            sx={{
                                [`& .MuiDataGrid-row.${SELECTED_ROW_CLASS}`]: {
                                    bgcolor: 'action.selected',
                                    '&:hover': {bgcolor: 'action.selected'},
                                },
                            }}
                        />
                    </Box>
                </Box>
                <Snackbar
                    key={toast?.key}
                    open={Boolean(toast)}
                    autoHideDuration={TOAST_DURATION_MS}
                    onClose={() => setToast(null)}
                    anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                >
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 2,
                        py: 1,
                        borderRadius: 1,
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        boxShadow: 3,
                        border: 1,
                        borderColor: 'divider',
                    }}>
                        {toast?.action === 'added'
                            ? <CheckIcon size={18}/>
                            : <Trash2Icon size={18}/>}
                        <span>{toast?.action === 'added' ? 'Добавлено' : 'Удалено'}</span>
                    </Box>
                </Snackbar>
            </Dialog>
            {onCreateEntity && (
                <ItemEditorDialog
                    open={createOpen}
                    kind={kind}
                    item={null}
                    onClose={handleCreateClose}
                    onSave={handleCreateSave}
                    onCreateEntity={onCreateEntity}
                    error={createError}
                />
            )}
        </FormControl>
    );
};

export default ItemSelect;
