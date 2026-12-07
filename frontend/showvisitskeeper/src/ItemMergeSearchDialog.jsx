import React, {useCallback, useState} from 'react';
import {Box, Dialog, IconButton, Stack, TextField, Tooltip, debounce} from '@mui/material';
import {SearchIcon, XIcon} from 'lucide-react';
import GridView from './GridView';
import {fetchEntityOrNull, fetchSearch} from './util';

// `kind` -> EntityType для серверной фильтрации `item_types_order` на `/search/json`
const kindToEntityType = (kind) => (kind ? String(kind).toUpperCase() : undefined);

const sameId = (a, b) => String(a) === String(b);

/**
 * Окно поиска сущности того же типа для слияния.
 * При выборе сущности вызывается `onSelect(item)` с полными данными выбранной сущности.
 */
const ItemMergeSearchDialog = ({open, kind, excludeId, onSelect, onClose}) => {
    const [inputValue, setInputValue] = useState('');
    const [term, setTerm] = useState('');

    const handleSearch = useCallback(
        debounce((value) => {
            setTerm(value);
        }, 300),
        [],
    );

    React.useEffect(() => {
        handleSearch(inputValue);
    }, [inputValue, handleSearch]);

    const handleItemClick = useCallback((id, type) => {
        if (!id) return;
        if (excludeId && sameId(id, excludeId)) return;
        const itemType = type || kind;
        fetchEntityOrNull({id, type: itemType})
            .then((item) => {
                if (!item || !item.id) return;
                if (excludeId && sameId(item.id, excludeId)) return;
                onSelect?.(item);
            })
            .catch(() => {
            });
    }, [excludeId, kind, onSelect]);

    const gridFetchItems = useCallback(async (page, pageSize) => {
        const kindItems = kind ? [kindToEntityType(kind)] : undefined;
        const res = await fetchSearch(term, page, pageSize, kindItems);
        const content = (res?.content || []).filter((i) => !excludeId || !sameId(i?.id ?? i?.uuid, excludeId));
        return {...res, content};
    }, [kind, term, excludeId]);

    const gridColumns = [
        {field: 'searchResultName', headerName: 'Имя', width: 290},
        {field: 'translatedType', headerName: 'Тип', width: 100},
    ];

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}
                   sx={{px: 1, pt: 1, pb: 1}}>
                <Tooltip title="Закрыть">
                    <IconButton onClick={onClose} aria-label="Закрыть">
                        <XIcon/>
                    </IconButton>
                </Tooltip>
                <Box sx={{flexGrow: 1, textAlign: 'center', fontWeight: 600}}>
                    Поиск сущности для слияния
                </Box>
                <Box sx={{width: 40}}/>
            </Stack>
            <Box sx={{height: 560, display: 'flex', flexDirection: 'column', px: 2, pb: 2}}>
                <TextField
                    autoFocus
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    label="Поиск"
                    placeholder="Поиск"
                    sx={{mb: 1}}
                    InputProps={{
                        startAdornment: (
                            <Box sx={{display: 'flex', mr: 1, color: 'text.secondary'}}>
                                <SearchIcon size={18}/>
                            </Box>
                        ),
                    }}
                />
                <Box sx={{flexGrow: 1, minHeight: 0, overflow: 'auto'}}>
                    <GridView
                        columns={gridColumns}
                        fetchItems={gridFetchItems}
                        itemsType={kind}
                        onItemClick={handleItemClick}
                        fetchItemsState={term}
                        showFirstLastPageButtons
                    />
                </Box>
            </Box>
        </Dialog>
    );
};

export default ItemMergeSearchDialog;
