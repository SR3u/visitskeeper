import React, {useCallback, useEffect, useReducer, useRef, useState} from 'react'
import {ChevronLeftIcon, ChevronsLeftIcon, SearchIcon, Share2Icon, XIcon} from 'lucide-react'
import {
    AppBar,
    IconButton,
    TextField,
    Box, List,
    Toolbar,
    Typography,
    Drawer,
    Grid, debounce, Tooltip, InputAdornment, Snackbar
} from "@mui/material";
import GridView from "./GridView";
import SelectedItemView from "./SelectedItemView";
import {itemName} from "./ItemViewUtil";
import ItemTypeMenu from "./ItemTypeMenu";
import ItemEditorDialog from "./ItemEditorDialog";
import ItemDeleteDialog from "./ItemDeleteDialog";
import ItemMergeDialog from "./ItemMergeDialog";
import ItemMergeSearchDialog from "./ItemMergeSearchDialog";
import {deleteItem, fetchEntityOrNull, fetchItem, fetchSearch, mergeItem, saveItem} from "./util";
import {emptyHistory, entryFromItem, normalizeEntry, openEntry, removeAt, removeMatching} from "./entityHistory";
import {parseItemUrl, replaceItemUrl, pushItemUrl, urlForItem} from "./itemUrl";
import {useAuth} from "./AuthContext";
import UserMenu from "./UserMenu";


const GoogleSearchBar = () => {

    //const [, forceUpdate] = useReducer(x => x + 1, 0);

    const [open, setOpen] = React.useState(false);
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
    // ссылка на элемент в адресной строке имеет приоритет над сохранённым состоянием
    const urlEntryOnLoad = parseItemUrl();
    const [selectedItem, setSelectedItem] = useState(urlEntryOnLoad ? null : initialSelectedItem);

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
    const [mergeSearch, setMergeSearch] = useState(null); // {kind, leftItem}
    const [merge, setMerge] = useState(null); // {kind, leftItem, rightItem}

    // ---- история навигации между открытыми сущностями ----
    // Список {id, type}; максимум HISTORY_LIMIT=256 не уникальных записей;
    // сущность перезапрашивается с бэкенда при переходе. Кнопки «назад»/«вперёд»
    // (браузер + Android) обрабатываются через popstate поверх history.pushState.
    const historyRef = useRef(null);
    if (historyRef.current === null) {
        // восстановленная открытая сущность — первая запись истории;
        // ссылка из URL (`#/item/<type>/<id>`) имеет приоритет над сохранённым состоянием
        const seed = urlEntryOnLoad ?? entryFromItem(initialSelectedItem);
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

    // Показать сущность без изменения истории (state/localStorage).
    const showItem = useCallback((item) => {
        displaySelected(item, item ? item['_type'] : undefined)
    }, [displaySelected]);

    // Показать + синхронизировать URL (replaceState, без новой записи истории).
    const applyItem = useCallback((item) => {
        showItem(item)
        replaceItemUrl(item)
    }, [showItem]);

    // Открытие сущности: показать + записать в историю + pushState со ссылкой на элемент.
    const navigate = useCallback((item) => {
        const entry = entryFromItem(item)
        if (!entry) {
            applyItem(item)
            return
        }
        showItem(item)
        historyRef.current = openEntry(historyRef.current, entry)
        browserPosRef.current += 1
        pushItemUrl(item, browserPosRef.current)
    }, [applyItem, showItem]);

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

    // ---- восстановление при загрузке: ссылка из URL / сохранённое состояние ----
    const [bootstrapped, setBootstrapped] = useState(false);
    const bootstrapRef = useRef(false);
    useEffect(() => {
        if (bootstrapRef.current) return;
        bootstrapRef.current = true;
        let cancelled = false;
        (async () => {
            const urlEntry = parseItemUrl();
            if (urlEntry) {
                const item = await fetchEntityOrNull(urlEntry);
                if (cancelled) return;
                if (item) {
                    showItem(item);          // сущность из ссылки
                    replaceItemUrl(item);    // нормализовать URL
                    setBootstrapped(true);
                    return;
                }
                // битая ссылка на элемент — очистить историю и URL
                historyRef.current = emptyHistory();
                replaceItemUrl(null);
            } else if (initialSelectedItem) {
                replaceItemUrl(initialSelectedItem); // восстановленное состояние + URL
            }
            if (!cancelled) setBootstrapped(true);
        })();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ---- нет текущего элемента ----
    // если текущего элемента нет, но у пользователя есть сопоставленный person — открыть его;
    // person может отсутствовать на бэкенде (personId не указывает на существующий элемент) — тогда пустая страница.
    useEffect(() => {
        if (!bootstrapped) return;
        if (selectedItem?.id) return;
        const personId = user?.personId;
        if (!personId) {
            replaceItemUrl(null);
            return;
        }
        let cancelled = false;
        fetchEntityOrNull({id: personId, type: 'person'})
            .then(p => {
                if (cancelled) return;
                if (p) navigate(p);            // открыть person вместо пустой страницы + обновить URL
                else replaceItemUrl(null);     // сопоставленный person не существует — пустая страница
            })
            .catch(() => { if (!cancelled) replaceItemUrl(null); });
        return () => { cancelled = true; };
    }, [bootstrapped, selectedItem, user?.personId, navigate]);

    // ---- кнопка «Поделиться»: ссылка на текущий открытый элемент ----
    const [shareNotice, setShareNotice] = useState('');
    const currentEntry = entryFromItem(selectedItem);
    const handleShare = useCallback(async () => {
        const entry = entryFromItem(selectedItem);
        if (!entry) return;
        const url = urlForItem(selectedItem);
        replaceItemUrl(selectedItem); // адресная строка совпадает с текущим элементом
        const title = itemName(selectedItem) || header || 'Show Visits Keeper';
        const nav = (typeof navigator !== 'undefined') ? navigator : null;
        if (nav && typeof nav.share === 'function') {
            try {
                await nav.share({title, url});
                return;
            } catch (e) {
                return; // пользователь отменил / ошибка шеринга
            }
        }
        try {
            if (nav?.clipboard?.writeText) {
                await nav.clipboard.writeText(url);
                setShareNotice('Ссылка скопирована');
                return;
            }
        } catch (e) {
            // буфер обмена недоступен
        }
        try {
            window.prompt('Ссылка на элемент:', url);
        } catch (e) {
            // ignore
        }
    }, [selectedItem, header]);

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
        applyItem(null);
        setHeader("Поиск");
    }, [deleteTarget, applyItem]);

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

    // ---- слияние двух сущностей ----

    // Кнопка «Слияние» в окне редактирования: закрываем редактор, открываем поиск сущности того же типа.
    const handleEditorMerge = useCallback(async () => {
        const kind = editor?.kind;
        const item = editor?.item;
        setEditor(null);
        if (!kind || !item?.id) {
            return;
        }
        let leftItem = item;
        try {
            const fresh = await fetchEntityOrNull({id: item.id, type: kind});
            if (fresh) leftItem = fresh;
        } catch (e) {
            // используем данные, уже открытые в редакторе
        }
        setMergeSearch({kind, leftItem});
    }, [editor]);

    const handleMergeSearchClose = useCallback(() => {
        setMergeSearch(null);
    }, []);

    // Выбор второй сущности в окне поиска: открываем окно слияния.
    const handleMergeSearchSelect = useCallback((rightItem) => {
        if (!mergeSearch) return;
        const {kind, leftItem} = mergeSearch;
        setMergeSearch(null);
        if (!rightItem || !rightItem.id) return;
        if (leftItem?.id && String(rightItem.id) === String(leftItem.id)) return;
        setMerge({kind, leftItem, rightItem});
    }, [mergeSearch]);

    const handleMergeClose = useCallback(() => {
        setMerge(null); // «Отмена» просто закрывает окно
    }, []);

    const mergeEntities = useCallback(async (kind, keepId, removeId, payload) => {
        await mergeItem(kind, keepId, removeId, payload);
        // удалённая сущность исчезает из локальной истории навигации
        const removed = normalizeEntry(removeId, kind);
        historyRef.current = removeMatching(historyRef.current, removed);
        let kept = null;
        try {
            kept = await fetchEntityOrNull({id: keepId, type: kind});
        } catch (e) {
            kept = null;
        }
        if (kept && kept.id) {
            applyItem(kept); // открыть оставшуюся сущность; ссылки на другую уже перенесены
        } else {
            applyItem(null);
        }
        setHeader("Поиск");
    }, [applyItem]);

    const handleKeepLeft = useCallback(async (payload) => {
        if (!merge) return;
        await mergeEntities(merge.kind, merge.leftItem.id, merge.rightItem.id, payload);
        setMerge(null);
    }, [merge, mergeEntities]);

    const handleKeepRight = useCallback(async (payload) => {
        if (!merge) return;
        await mergeEntities(merge.kind, merge.rightItem.id, merge.leftItem.id, payload);
        setMerge(null);
    }, [merge, mergeEntities]);

    const selectItem = useCallback((item) => {
        setOpen(false);
        fetchItem(item.id, item.type)
            .then(p => navigate(p))
            .catch(() => {})
    }, [navigate])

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
                        <Tooltip title="Поделиться ссылкой на текущий элемент">
                            <span>
                                <IconButton
                                    color="inherit"
                                    aria-label="share"
                                    disabled={!currentEntry}
                                    onClick={handleShare}
                                >
                                    <Share2Icon/>
                                </IconButton>
                            </span>
                        </Tooltip>
                        {canWrite && <ItemTypeMenu onSelect={(type) => openEditor(type, null)}/>}
                        <UserMenu onOpenPerson={(personId) => selectItem({id: personId, type: 'person'})}/>
                    </Toolbar>
                </AppBar>
            </Box>
            <Drawer open={open} onClose={toggleDrawer(false)}>
                <Box sx={{width: 400, maxWidth: '100vw', boxSizing: 'border-box', overflowX: 'auto'}} role="presentation">
                    <List sx={{px: 1}}>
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
                                {field: 'searchResultName', headerName: 'Имя', flex: 3, minWidth: 160},
                                //{field: 'description', headerName: 'Описание', width: 110},
                                {field: 'translatedType', headerName: 'Тип', flex: 1, minWidth: 72},
                            ]}
                            fetchItems={(page, pageSize) => doSearch(searchTerm, page, pageSize)}
                            itemsType={'composition'}
                            onItemClick={onSelectF}
                            initialPaginationModel={searchResultsPaginationModel}
                            onPaginationModelChange={onSearchResultsPaginationModelChange}
                            fetchItemsState={searchTerm}
                            itemPreProcess={itemPreProcess}
                            showFirstLastPageButtons
                            sx={{minWidth: 0, maxWidth: '100%'}}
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
                onMerge={handleEditorMerge}
            />
            <ItemDeleteDialog
                open={deleteTarget != null}
                kind={deleteTarget?.kind}
                item={deleteTarget?.item}
                onClose={closeDelete}
                onConfirm={handleDelete}
            />
            <ItemMergeSearchDialog
                open={mergeSearch != null}
                kind={mergeSearch?.kind}
                excludeId={mergeSearch?.leftItem?.id}
                onClose={handleMergeSearchClose}
                onSelect={handleMergeSearchSelect}
            />
            <ItemMergeDialog
                open={merge != null}
                kind={merge?.kind}
                leftItem={merge?.leftItem}
                rightItem={merge?.rightItem}
                onCancel={handleMergeClose}
                onKeepLeft={handleKeepLeft}
                onKeepRight={handleKeepRight}
            />
            <Snackbar
                open={!!shareNotice}
                autoHideDuration={3000}
                onClose={() => setShareNotice('')}
                message={shareNotice}
            />
        </div>

    )
}

export default GoogleSearchBar