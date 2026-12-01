import React, {useCallback, useEffect, useReducer, useState} from 'react'
import {ChevronLeftIcon, ChevronsLeftIcon, SearchIcon, SunIcon, MoonIcon} from 'lucide-react'
import {
    AppBar,
    IconButton,
    TextField,
    Box, List,
    Toolbar,
    Typography,
    Drawer,
    Grid, debounce, Tooltip
} from "@mui/material";
import GridView from "./GridView";
import SelectedItemView from "./SelectedItemView";
import {itemName} from "./ItemViewUtil";
import {useThemeMode} from "./ThemeContext";
import ItemTypeMenu from "./ItemTypeMenu";
import ItemEditorDialog from "./ItemEditorDialog";
import ItemDeleteDialog from "./ItemDeleteDialog";
import {deleteItem, fetchItem, fetchSearch, saveItem} from "./util";
import {useAuth} from "./AuthContext";
import UserMenu from "./UserMenu";


const GoogleSearchBar = () => {

    //const [, forceUpdate] = useReducer(x => x + 1, 0);

    const [open, setOpen] = React.useState(false);
    const {mode, toggleTheme} = useThemeMode();
    const {canWrite, user} = useAuth();

    const toggleDrawer = useCallback((newOpen) => () => {
        setOpen(newOpen);
    }, [setOpen]);

    var pageSize = 20

    const [pages, setPages] = useState(0)
    const [page, setPage] = useState(1)

    //console.log(window.localStorage)

    const [searchTerm, setSearchTerm] = useState(window.localStorage.getItem("state.searchTerm"))
    const [searchTermFinal, setSearchTermFinal] = useState('')

    let initialSelectedItem = null
    try {
        initialSelectedItem = window.localStorage.getItem("state.selectedItem") ? JSON.parse(window.localStorage.getItem("state.selectedItem")) : null;
    } catch (e) {}
    const [selectedItem, setSelectedItem] = useState(initialSelectedItem);

    let initialPaginationState = {
        page: 0,
        pageSize: 10,
    };
    try {
        initialPaginationState = window.localStorage.getItem("state.initialSearchPaginationState") ? JSON.parse(window.localStorage.getItem("state.initialSearchPaginationState")) : null;
    } catch (e) {}
    const [searchResultsPaginationModel, setSearchResultsPaginationModel] = useState(initialPaginationState);
    const onSearchResultsPaginationModelChange = useCallback((model, details) => {
        setSearchResultsPaginationModel(model)
        window.localStorage.setItem("state.initialSearchPaginationState", JSON.stringify(model))
    }, [setSearchResultsPaginationModel])

    const [header, setHeader] = useState("Поиск");

    const [editor, setEditor] = useState(null); // {kind, item}
    const [deleteTarget, setDeleteTarget] = useState(null); // {kind, item}




    function doSearch(term, page, pageSize) {
        if (!page) {
            page = 0
        }
        if (!pageSize) {
            pageSize = 25
        }
        if (!term) {
            term = searchTerm
        }
        //setSearchTerm(term)

        let fetched = fetchSearch(term, page, pageSize)
        // if(searchTerm !== term){
        //     return new Promise(()=>{})
        // }
        return fetched.then((res) => {
            window.localStorage.setItem("state.searchTerm", term)
            return res
        })
    }


    const handleSearch = useCallback(
        debounce((term) => {
            setSearchTermFinal(term)
        }, 300),
        [],
    )

    useEffect(() => {
        handleSearch(searchTerm)
    }, [searchTerm, handleSearch])

    const handleInputChange = (e) => {
        setSearchTerm(e.target.value)
    }

    const displaySelected = useCallback((item, type) => {
        window.localStorage.setItem("state.selectedItem", JSON.stringify(item))
        setSelectedItem(item)
        //setOpen(false);
        //toggleDrawer(false)
    }, [setSelectedItem])//[setSelectedItem, toggleDrawer, setOpen]);

    const openEditor = useCallback((kind, item) => {
        setEditor({kind, item});
    }, []);

    const closeEditor = useCallback(() => {
        setEditor(null);
    }, []);

    const openDelete = useCallback((kind, item) => {
        setDeleteTarget({kind, item});
    }, []);

    const closeDelete = useCallback(() => {
        setDeleteTarget(null);
    }, []);

    const handleDelete = useCallback(async () => {
        if (!deleteTarget?.item?.id) {
            return;
        }
        await deleteItem(deleteTarget.kind, deleteTarget.item.id);
        displaySelected(null, undefined);
        setHeader("Поиск");
    }, [deleteTarget, displaySelected]);

    const handleEditorSave = useCallback(async (payload) => {
        const saved = await saveItem(editor.kind, editor.item?.id, payload);
        const savedId = saved?.id;
        if (!savedId) {
            return null;
        }
        return fetchItem(savedId, saved?._type || editor.kind).then(p => {
            displaySelected(p, p?.['_type']);
            return p;
        });
    }, [editor, displaySelected]);

    const selectItem = useCallback((item) => {
        displaySelected(undefined, undefined)
        setOpen(false);
        fetchItem(item.id, item.type)
            .then(p => displaySelected(p, p['_type']))
    }, [displaySelected])

    function itemPreProcess(item) {
        //console.log(item)
        if(item?.type?.toLowerCase() === 'visit') {
            item.searchResultName=itemName(item)+' '+item?.description
        }
    }



    // function updatePage(value) {
    //     setPage(value)
    //     doSearch(null);
    // }

    // const handleChange = (event, value) => {
    //     updatePage(value);
    // };

    const onSelectF = useCallback((id, type) => {
        selectItem({id: id, type: type});
    }, [selectItem]);

    // Todo for you: Add the below code to the GoogleSearchBar component:
    return (
        //<div className="flex min-h-screen flex-col items-center bg-white p-4">
        <div>
            <Box sx={{flexGrow: 1}}>
                <AppBar position="static">
                    <Toolbar>
                        <Tooltip title="Поиск">
                            <IconButton
                                size="large"
                                edge="start"
                                color="inherit"
                                aria-label="menu"
                                sx={{mr: 2}}
                                onClick={toggleDrawer(true)}
                            >
                                <SearchIcon/>
                            </IconButton>
                        </Tooltip>
                        <Typography variant="h6" component="div" sx={{flexGrow: 1}}>
                            {header}
                        </Typography>
                        <Tooltip title={mode === 'dark' ? 'Светлая тема' : 'Тёмная тема'}>
                            <IconButton color="inherit" onClick={toggleTheme}>
                                {mode === 'dark' ? <SunIcon/> : <MoonIcon/>}
                            </IconButton>
                        </Tooltip>
                        {canWrite && <ItemTypeMenu onSelect={(type) => openEditor(type, null)}/>}
                        <UserMenu/>
                    </Toolbar>
                </AppBar>
            </Box>
            <Drawer open={open} onClose={toggleDrawer(false)}>
                <Box sx={{width: 400}} role="presentation">
                    <List>
                        <Grid container spacing={2}>
                            <TextField
                                type="text"
                                value={searchTerm}
                                onChange={handleInputChange}
                                sx={{
                                    width: '100%',
                                    borderRadius: '9999px',
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '9999px',
                                    },
                                }}
                                placeholder="Поиск"
                            />

                            <IconButton size="large" type="submit"
                                        onSubmit={handleSearch}>
                                <SearchIcon/>
                            </IconButton>
                            <Box sx={{flexGrow: 1}}/>
                            <IconButton size="large" type="submit"
                                        onClick={toggleDrawer(false)}>
                                <ChevronLeftIcon/>
                            </IconButton>
                        </Grid>

                        <GridView
                            columns={[
                                {field: 'searchResultName', headerName: 'Имя', width: 290},
                                //{field: 'description', headerName: 'Описание', width: 110},
                                {field: 'translatedType', headerName: 'Тип', width: 100},
                            ]}
                            fetchItems={(page, pageSize) => doSearch(searchTerm, page, pageSize)}
                            itemsType={'composition'}
                            onItemClick={onSelectF}
                            initialPaginationModel={searchResultsPaginationModel}
                            onPaginationModelChange={onSearchResultsPaginationModelChange}
                            fetchItemsState={searchTerm}
                            itemPreProcess={itemPreProcess}
                        />
                    </List>
                </Box>
            </Drawer>
            <Box sx={{textAlign: 'center'}}>
                <div>

                    <div><SelectedItemView initialItem={selectedItem} setHeader={setHeader}
                                         onEdit={canWrite ? (item) => openEditor((item?._type || '').toLowerCase(), item) : undefined}
                                         onDelete={canWrite ? (item) => openDelete((item?._type || '').toLowerCase(), item) : undefined}/></div>

                </div>
            </Box>
            <ItemEditorDialog
                open={editor != null}
                kind={editor?.kind}
                item={editor?.item}
                currentUser={user}
                onClose={closeEditor}
                onSave={handleEditorSave}
            />
            <ItemDeleteDialog
                open={deleteTarget != null}
                kind={deleteTarget?.kind}
                item={deleteTarget?.item}
                onClose={closeDelete}
                onConfirm={handleDelete}
            />
        </div>

    )
}

export default GoogleSearchBar