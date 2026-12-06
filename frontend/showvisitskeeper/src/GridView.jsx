import {DataGrid} from "@mui/x-data-grid";
import React, {useCallback} from "react";
import {itemName} from "./ItemViewUtil";
import {translateItemType} from "./util";


function GridView({columns, fetchItems, fetchItemsState, itemsType, onItemClick, initialPaginationModel, onPaginationModelChange, itemPreProcess, getRowClassName, sx, showFirstLastPageButtons, paginationNoWrap}) {

    if (typeof (columns) == 'string') {
        columns = JSON.parse(columns);
    }

    if(!initialPaginationModel) {
        initialPaginationModel = {
            page: 0,
            pageSize: 10,
        };
    }

    const [rows, setRows] = React.useState([]);
    const [totalPages, setTotalPages] = React.useState(0);
    const [totalItems, setTotalItems] = React.useState(0);
    const [paginationModel, setPaginationModel] = React.useState(initialPaginationModel);
    const [loading, setLoading] = React.useState(false);

    const onPaginationModelChangeC = useCallback((model, details) => {
        setPaginationModel(model);
        if(onPaginationModelChange) {
            onPaginationModelChange(model, details);
        }
    }, [onPaginationModelChange])

    const [
        filterModel, setFilterModel] = React.useState({items: []});
    const [sortModel, setSortModel] = React.useState([]);

    function onCellClickF(params, event, details) {
        let id = params.row.uuid;
        let rowType = params?.row?._type;
        if (rowType && (typeof rowType != 'string')) {
            rowType = itemsType;
        }
        if ((typeof rowType == 'string') && rowType.length === 0) {
            rowType = itemsType;
        }
        let type = rowType?.toLowerCase() || '';
        //console.log({row: params.row, id: id, type: type});
        onItemClick(id, type)
    }


    React.useEffect(() => {
        const fetcher = async () => {
            // console.log('process.env', process.env);
            // console.log(process.env)
            var pageSize = paginationModel.pageSize
            if (!pageSize) {
                pageSize = 10;
            }
            // fetch data from server
            setLoading(true);

            fetchItems(paginationModel.page, pageSize)
                .then(res => {
                //console.log(res);
                const data = res.content
                const p = res.pages
                setTotalPages(p.pages)
                setTotalItems(p.items)
                for (let i = 0; i < data.length; i++) {
                    let item = data[i];
                    item.uuid = item.id
                    item.id = i + paginationModel.page * pageSize
                    item.typeDisplayName = item?.type?.displayName
                    if (!item._type) {
                        item._type = item.type
                    }
                    translateItemType(item)
                    item.searchResultName=itemName(item)
                    if (itemPreProcess) {
                        itemPreProcess(item)
                    }

                }
                //console.log(data)
                setRows(data);
                setLoading(false);

            })
        };
        fetcher();
    }, [fetchItems, paginationModel, sortModel, filterModel, totalItems, itemPreProcess]);

    return (

        <DataGrid
            pageSizeOptions={[5, 10, 25, 50]}
            initialState={{
                pagination: {
                    paginationModel: {pageSize: 10, page: 0},
                },
            }}
            // pagination
            columns={columns}
            // sortingMode="server"
            // filterMode="server"
            disableColumnSorting
            disableColumnFilter
            disableColumnMenu
            paginationMode="server"
            rowCount={totalItems}
            rows={rows}
            loading={!rows || rows.length === 0 || loading}
            paginationModel={paginationModel}
            onPaginationModelChange={onPaginationModelChangeC}
            onSortModelChange={setSortModel}
            onFilterModelChange={setFilterModel}
            onCellClick={onCellClickF}
            disableRowSelectionOnClick
            getRowClassName={getRowClassName}
            sx={{
                ...(sx || {}),
                ...(showFirstLastPageButtons ? {'.MuiDataGrid-footerContainer': {height: 'auto', minHeight: 'auto', overflow: 'visible'}} : {}),
            }}
            slotProps={{
                basePagination: {
                    showFirstButton: !!showFirstLastPageButtons,
                    showLastButton: !!showFirstLastPageButtons,
                    // компактная пагинация: вместе с кнопками «в начало/в конец»
                    // всё помещается (уменьшены отступы; `paginationNoWrap` — одна строка без переноса)
                    ...(showFirstLastPageButtons ? {
                        sx: {
                            // не скроллить саму пагинацию и не обрезать её футером
                            '&.MuiTablePagination-root': {overflow: 'visible', maxHeight: 'none', minHeight: 'auto', flexShrink: 0},
                            '.MuiTablePagination-toolbar': {minHeight: 36, paddingLeft: 4, paddingRight: 4, flexWrap: paginationNoWrap ? 'nowrap' : 'wrap', rowGap: 0.5},
                            '.MuiTablePagination-displayedRows': {margin: 0, whiteSpace: 'nowrap'},
                            '.MuiTablePagination-actions': {marginLeft: 'auto', display: 'flex', flexWrap: paginationNoWrap ? 'nowrap' : 'wrap', maxWidth: '100%'},
                            '.MuiTablePagination-actions .MuiIconButton-root': {padding: 2},
                            // мобильный адаптив: освобождаем место, чтобы поместилась кнопка «в конец»
                            '@media (max-width: 600px)': {
                                '&.MuiTablePagination-root': {paddingLeft: 0, paddingRight: 0, width: '100%', maxWidth: '100vw', minWidth: 0, position: 'sticky', left: 0},
                                '.MuiTablePagination-toolbar': {paddingLeft: 0, paddingRight: 0, maxWidth: '100%', justifyContent: 'center', alignItems: 'center'},
                                '.MuiTablePagination-spacer': {display: 'none'},
                                '.MuiDataGrid-root': {minWidth: 0},
                                '.MuiTablePagination-input': {display: 'none'},
                                '.MuiTablePagination-selectLabel': {display: 'none'},
                                '.MuiTablePagination-displayedRows': {fontSize: 11, flex: '1 1 100%', width: '100%', marginLeft: 0, marginRight: 0, textAlign: 'center', justifyContent: 'center', alignItems: 'center', display: 'flex'},
                                '.MuiTablePagination-actions': {marginLeft: 4, marginRight: 4, width: 'calc(100% - 8px)', maxWidth: 'calc(100vw - 8px)', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 2},
                                '.MuiTablePagination-actions .MuiIconButton-root': {padding: 4, margin: 0, width: '100%', minWidth: 0, height: 44, minHeight: 44},
                                '.MuiTablePagination-actions .MuiSvgIcon-root': {fontSize: 22},
                            },
                        },
                    } : {}),
                },
            }}
        />

    )
}

export default GridView;