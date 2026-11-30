import React, {useState} from 'react';
import {IconButton, Menu, MenuItem, Tooltip} from '@mui/material';
import {PlusIcon} from 'lucide-react';
import {ITEM_TYPES} from './util';

const ItemTypeMenu = ({onSelect}) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleSelect = (type) => {
        handleClose();
        onSelect(type);
    };

    return (
        <>
            <Tooltip title="Создать">
                <IconButton
                    color="inherit"
                    aria-label="create"
                    onClick={handleClick}
                >
                    <PlusIcon/>
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
            >
                {ITEM_TYPES.map((itemType) => (
                    <MenuItem
                        key={itemType.type}
                        onClick={() => handleSelect(itemType.type)}
                    >
                        {itemType.label}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
};

export default ItemTypeMenu;
