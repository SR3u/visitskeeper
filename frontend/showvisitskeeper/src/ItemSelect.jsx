import React, {useCallback, useEffect, useState} from 'react';
import {Box, Dialog, FormControl, FormLabel, IconButton, TextField, debounce} from '@mui/material';
import {XIcon, SearchIcon} from 'lucide-react';
import GridView from './GridView';
import {fetchItem, fetchSearch} from './util';
import {itemName} from './ItemViewUtil';

// `kind` -> EntityType для серверной фильтрации `item_types_order` на `/search/json`
const kindToEntityType = (kind) => (kind ? String(kind).toUpperCase() : undefined);

const ItemSelect = ({label, kind, selectedItems, onChange, fetchItems, multiple}) => {
    const selected = Array.isArray(selectedItems) ? selectedItems : [];
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [term, setTerm] = useState('');

    const handleSearch = useCallback(
        debounce((value) => {
            setTerm(value)
        }, 300),
        [],
    );

    useEffect(() => {
        handleSearch(inputValue)
    }, [inputValue, handleSearch])

    const handleOpen = useCallback(() => {
        setInputValue('');
        setTerm('');
        setOpen(true);
    }, []);

    const handleClose = useCallback(() => {
        setOpen(false);
    }, []);

    const handleItemClick = useCallback((id, type) => {
        fetchItem(id, type)
            .then(item => {
                const items = multiple
                    ? [...selected.filter(i => i?.id !== item?.id), item].filter(i => i)
                    : [item];
                onChange(items);
            })
    }, [multiple, selected, onChange]);

    const handleRemove = useCallback((id) => {
        if (multiple) {
            onChange(selected.filter(i => i?.id !== id));
        }
    }, [multiple, selected, onChange]);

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
            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <Box sx={{height: 420, display: 'flex', flexDirection: 'column'}}>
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
                    />
                    <Box sx={{flexGrow: 1, overflow: 'auto'}}>
                        <GridView
                            columns={[
                                {field: 'searchResultName', headerName: 'Имя', width: 290},
                                {field: 'translatedType', headerName: 'Тип', width: 100},
                            ]}
                            fetchItems={async (page, pageSize) => {
                                const kindItems = kind ? [kindToEntityType(kind)] : undefined;
                                const res = await (fetchItems
                                    ? fetchItems(term, page, pageSize, kindItems)
                                    : fetchSearch(term, page, pageSize, kindItems));
                                return {...res, content: res?.content || []};
                            }}
                            itemsType={kind}
                            onItemClick={handleItemClick}
                            fetchItemsState={term}
                        />
                    </Box>
                </Box>
            </Dialog>
        </FormControl>
    );
};

export default ItemSelect;
