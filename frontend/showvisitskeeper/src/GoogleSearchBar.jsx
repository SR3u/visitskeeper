import React, {useCallback, useEffect, useReducer, useRef, useState} from 'react'
import {ChevronLeftIcon, ChevronsLeftIcon, SearchIcon, SunIcon, MoonIcon, XIcon} from 'lucide-react'
import {
    AppBar,
    IconButton,
    TextField,
    Box, List,
    Toolbar,
    Typography,
    Drawer,
    Grid, debounce, Tooltip, InputAdornment
} from "@mui/material";
import GridView from "./GridView";
import SelectedItemView from "./SelectedItemView";
import {itemName} from "./ItemViewUtil";
import {useThemeMode} from "./ThemeContext";
import ItemTypeMenu from "./ItemTypeMenu";
import ItemEditorDialog from "./ItemEditorDialog";
import ItemDeleteDialog from "./ItemDeleteDialog";
import {deleteItem, fetchEntityOrNull, fetchItem, fetchSearch, saveItem} from "./util";
import {emptyHistory, entryFromItem, normalizeEntry, openEntry, removeAt, removeMatching} from "./entityHistory";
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

    // ---- история навигации между открытыми сущностями ----
    // Список {id, type}; максимум HISTORY_LIMIT=256 не уникальных записей;
    // сущность перезапрашивается с бэкенда при переходе. Кнопки «назад»/«вперёд»
    // (браузер + Android) обрабатываются через popstate поверх history.pushState.
    const historyRef = useRef(null);
    if (historyRef.current === null) {
        // восстановленная открытая сущность (state.selectedItem) — первая запись истории
        const seed = entryFromItem(initialSelectedItem);
        historyRef.current = seed ? openEntry(emptyHistory(), seed) : emptyHistory();
    }
    const browserPosRef = useRef(0);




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

    const clearSearchTerm = () => {
        setSearchTerm('')
    }

    const displaySelected = useCallback((item, type) => {
        window.localStorage.setItem("state.selectedItem", JSON.stringify(item ?? null))
        setSelectedItem(item)
        //setOpen(false);
        //toggleDrawer(false)
    }, [setSelectedItem])//[setSelectedItem, toggleDrawer, setOpen]);

    // Показать сущность без изменения истории и без pushState.
    const applyItem = useCallback((item) => {
        displaySelected(item, item ? item['_type'] : undefined)
    }, [displaySelected]);

    function pushBrowserMarker() {
        browserPosRef.current += 1
        try {
            window.history.pushState({__svkPos: browserPosRef.current}, '', window.location.href)
        } catch (e) {}
    }

    // Открытие сущности: показать + записать в историю + pushState.
    const navigate = useCallback((item) => {
        const entry = entryFromItem(item)
        if (!entry) {
            applyItem(item)
            return
        }
        applyItem(item)
        historyRef.current = openEntry(historyRef.current, entry)
        pushBrowserMarker()
    }, [applyItem]);

    // Переход «назад»/«вперёд» по своему списку; сущность перезапрашивается с бэкенда.
    // Если цель отсутствует на бэкенде — удаляем её из истории и переключаемся на предыдущую.
    const goTo = useCallback(async (targetIndex) => {
        let h = historyRef.current
        if (targetIndex < 0 || targetIndex >= h.entries.length) return
        const entry = h.entries[targetIndex]
        const item = await fetchEntityOrNull(entry)
        if (!item) {
            const afterRemoval = removeAt(h, targetIndex)
            historyRef.current = afterRemoval
            if (afterRemoval.entries.length === 0) { applyItem(null); return } // пустая история — как сейчас пусто
            await goTo(targetIndex - 1) // переключиться на предыдущую
            return
        }
        historyRef.current = {...historyRef.current, index: targetIndex}
        applyItem(item)
    }, [applyItem]);

    const goBack = useCallback(() => {
        const h = historyRef.current
        if (h.entries.length <= 1) return // если сущность пока только одна — не реагируем
        if (h.index >= h.entries.length) { goTo(h.entries.length - 1); return } // «хвост» (пустое состояние) → последняя
        goTo(h.index - 1)
    }, [goTo]);

    const goForward = useCallback(() => {
        const h = historyRef.current
        if (h.entries.length <= 1) return
        goTo(h.index + 1)
    }, [goTo]);

    // Кнопка «назад»/«вперёд» браузера + Android (popstate поверх History API).
    useEffect(() => {
        try {
            window.history.replaceState({__svkPos: 0}, '', window.location.href)
        } catch (e) {}
        const onPopState = (e) => {
            const h = historyRef.current
            const targetPos = (e && e.state && typeof e.state.__svkPos === 'number') ? e.state.__svkPos : 0
            const prevPos = browserPosRef.current
            browserPosRef.current = targetPos
            const direction = targetPos < prevPos ? 'back' : (targetPos > prevPos ? 'forward' : null)
            if (!direction) return
            if (h.entries.length <= 1) return // если сущность пока только одна — не реагируем
            if (direction === 'back') goBack()
            else goForward()
        }
        window.addEventListener('popstate', onPopState)
        return () => window.removeEventListener('popstate', onPopState)
    }, [goBack, goForward]);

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
        // При удалении удаляем сущность и из истории (все вхождения).
        const removed = normalizeEntry(deleteTarget.item.id, deleteTarget.kind);
        const cleaned = removeMatching(historyRef.current, removed);
        // текущее пустое состояние — «хвост», чтобы «назад» вернул к предыдущей
        historyRef.current = {entries: cleaned.entries, index: cleaned.entries.length};
        displaySelected(null, undefined);
        setHeader("Поиск");
    }, [deleteTarget, displaySelected]);

    const handleEditorSave = useCallback(async (payload) => {
        const saved = await saveItem(editor.kind, editor.item?.id, payload);
        const savedId = saved?.id;
        if (!savedId) {
            return null;
        }
        const isNew = !editor.item?.id;
        return fetchItem(savedId, saved?._type || editor.kind).then(p => {
            if (isNew) {
                navigate(p); // создана новая сущность — открываем и записываем в историю
            } else {
                applyItem(p); // правка текущей — история не меняется
            }
            return p;
        });
    }, [editor, navigate, applyItem]);

    const selectItem = useCallback((item) => {
        displaySelected(undefined, undefined)
        setOpen(false);
        fetchItem(item.id, item.type)
            .then(p => navigate(p))
            .catch(() => {})
    }, [displaySelected, navigate])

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
                                value={searchTerm ?? ''}
                                onChange={handleInputChange}
                                sx={{
                                    width: '100%',
                                    borderRadius: '9999px',
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '9999px',
                                    },
                                }}
                                placeholder="Поиск"
                                InputProps={{
                                    endAdornment: searchTerm ? (
                                        <InputAdornment position="end">
                                            <IconButton
                                                size="small"
                                                type="button"
                                                aria-label="Очистить поиск"
                                                onClick={clearSearchTerm}
                                                onMouseDown={(e) => e.preventDefault()}
                                            >
                                                <XIcon size={18}/>
                                            </IconButton>
                                        </InputAdornment>
                                    ) : null,
                                }}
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
                                         onDelete={canWrite ? (item) => openDelete((item?._type || '').toLowerCase(), item) : undefined}
                                         onNavigate={navigate}/></div>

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