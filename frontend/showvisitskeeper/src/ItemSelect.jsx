import React, {useCallback, useEffect, useState} from 'react';
import {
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
import {CheckIcon, SearchIcon, Trash2Icon, XIcon} from 'lucide-react';
import GridView from './GridView';
import {fetchItem, fetchSearch} from './util';
import {itemName} from './ItemViewUtil';

// `kind` -> EntityType для серверной фильтрации `item_types_order` на `/search/json`
const kindToEntityType = (kind) => (kind ? String(kind).toUpperCase() : undefined);

const TOAST_DURATION_MS = 2000;
const SELECTED_ROW_CLASS = 'item-select-row-selected';

const sameId = (a, b) => String(a) === String(b);

const ItemSelect = ({label, kind, selectedItems, onChange, fetchItems, multiple}) => {
    const selected = Array.isArray(selectedItems) ? selectedItems : [];
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [term, setTerm] = useState('');
    // Черновик выбора внутри диалога; применяется по «Закрыть и применить», откатывается по «Закрыть и отменить».
    const [draft, setDraft] = useState([]);
    // Короткое всплывающее уведомление: {key, action: 'added'|'removed'}
    const [toast, setToast] = useState(null);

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
    }, [kind, fetchItems, term]);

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
                <Box sx={{height: 420, display: 'flex', flexDirection: 'column', px: 2}}>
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
                        sx={{mb: 1}}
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
                    <Box sx={{flexGrow: 1, overflow: 'auto'}}>
                        <GridView
                            columns={gridColumns}
                            fetchItems={gridFetchItems}
                            itemsType={kind}
                            onItemClick={handleItemClick}
                            fetchItemsState={term}
                            showFirstLastPageButtons
                            paginationNoWrap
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
        </FormControl>
    );
};

export default ItemSelect;
