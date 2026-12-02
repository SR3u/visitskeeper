import {fetchProductions, fetchVisits} from "./util";
import {avatarUrlFix, createProductionsDisplay, createVisitsDisplay, itemName} from "./ItemViewUtil";
import {PencilIcon, Trash2Icon} from 'lucide-react';
import {Card, CardContent, CardMedia, Chip, IconButton, Skeleton, Stack, Typography, useMediaQuery, useTheme} from "@mui/material";
import Box from "@mui/material/Box";
import React, {useCallback, useEffect} from "react";
import FullscreenImage from "./FullscreenImage";

const CompositionView = ({item, selectItemC, selectableItem, setHeader, onEdit, onDelete}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    useEffect(() => {
        setHeader(itemName(item));
    }, [item, setHeader]);

    let visitsDisplay = createVisitsDisplay(selectItemC, (page, pageSize) => fetchVisits({
        page: page,
        pageSize: pageSize,
        compositionId: item?.id
    }));

    let productionsDisplay = createProductionsDisplay(selectItemC, (page, pageSize) => {
        return fetchProductions({
            page: page,
            pageSize: pageSize,
            compositionId: item?.id
        });
    });

    let compositionTypeChipClicked = useCallback (() => {
        selectItemC(item?.type?.id, 'composition_type')
    }, [selectItemC])

    let avatarSize = isMobile ? 96 : isTablet ? 120 : 168;

    if (!item) {
        return (
            <Card sx={{m: {xs: 1, sm: 2}}}>
                <CardContent>
                    <Stack spacing={2}>
                        <Skeleton variant="rectangular" height={avatarSize + 32}/>
                        <Skeleton variant="text" width="60%"/>
                        <Skeleton variant="text" width="40%"/>
                        <Skeleton variant="text" width="50%"/>
                    </Stack>
                </CardContent>
            </Card>
        );
    }

    if (isMobile) {
        return (
            <Card sx={{m: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
                {item?.avatarUrl && (
                    <Box sx={{display: 'flex', justifyContent: 'center', pt: 2}}>
                        <FullscreenImage src={item?.avatarUrl} alt={itemName(item)}>
                            <CardMedia
                                component="img"
                                sx={{
                                    width: avatarSize,
                                    height: avatarSize,
                                    borderRadius: 2,
                                }}
                                image={avatarUrlFix(item?.avatarUrl)}
                                alt={itemName(item)}
                            />
                        </FullscreenImage>
                    </Box>
                )}
                <CardContent>
                    <Typography variant="h6" component="div" sx={{textAlign: 'center', mb: 0.5}}>
                        {itemName(item)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{textAlign: 'center', mb: 2}}>
                        <Chip
                            label={item?.type?.displayName}
                            size="small"
                            color="primary"
                            variant="outlined"
                            onClick={compositionTypeChipClicked}
                            sx={{mb: 1.5, fontWeight: 500}}
                        />

                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{textAlign: 'center', mb: 2}}>
                        {item?.composerIds?.length === 1
                            ? <>Композитор: {selectableItem(item?.composerIds[0], 'person', item?.composers[0]?.displayName)}</>
                            : <>Композиторы: {item?.composers?.map(composer =>
                                <span
                                    key={composer?.id}> {selectableItem(composer?.id, 'person', composer?.displayName)}</span>
                            )}</>
                        }
                    </Typography>
                    {productionsDisplay}
                    {visitsDisplay}
                    {(onEdit || onDelete) && (
                        <Box sx={{display: 'flex', justifyContent: 'flex-end', mt: 1}}>
                            {onEdit && (
                                <IconButton size="small" aria-label="edit" onClick={() => onEdit?.(item)}>
                                    <PencilIcon/>
                                </IconButton>
                            )}
                            {onDelete && (
                                <IconButton size="small" aria-label="delete" onClick={() => onDelete?.(item)}>
                                    <Trash2Icon/>
                                </IconButton>
                            )}
                        </Box>
                    )}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card sx={{m: 2, overflow: 'hidden'}}>
            <CardContent>
                <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2}}>
                    {item?.avatarUrl && (
                        <FullscreenImage src={item?.avatarUrl} alt={itemName(item)}>
                            <CardMedia
                                component="img"
                                sx={{
                                    width: avatarSize,
                                    height: avatarSize,
                                    borderRadius: 2,
                                    flexShrink: 0,
                                }}
                                image={avatarUrlFix(item?.avatarUrl)}
                                alt={itemName(item)}
                            />
                        </FullscreenImage>
                    )}
                    <Box sx={{flex: 1}}>
                        <Typography variant={isTablet ? 'h6' : 'h5'} component="div" sx={{mb: 0.5}}>
                            {itemName(item)}
                        </Typography>
                        <Typography variant={isTablet ? 'body2' : 'subtitle1'} color="text.secondary" sx={{mb: 1}}>
                            <Chip
                                label={item?.type?.displayName}
                                size="small"
                                color="primary"
                                variant="outlined"
                                onClick={compositionTypeChipClicked}
                                sx={{mb: 1.5, fontWeight: 500}}
                            />
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {item?.composerIds?.length === 1
                                ? <>Композитор: {selectableItem(item?.composerIds[0], 'person', item?.composers[0]?.displayName)}</>
                                : <>Композиторы: {item?.composers?.map(composer =>
                                    <span
                                        key={composer?.id}> {selectableItem(composer?.id, 'person', composer?.displayName)}</span>
                                )}</>
                            }
                        </Typography>
                    </Box>
                    {onEdit && (
                        <IconButton size="small" aria-label="edit" onClick={() => onEdit?.(item)} sx={{alignSelf: 'flex-start'}}>
                            <PencilIcon/>
                        </IconButton>
                    )}
                    {onDelete && (
                        <IconButton size="small" aria-label="delete" onClick={() => onDelete?.(item)} sx={{alignSelf: 'flex-start'}}>
                            <Trash2Icon/>
                        </IconButton>
                    )}
                </Box>
                {productionsDisplay}
                {visitsDisplay}
            </CardContent>
        </Card>
    );
};

export default CompositionView;