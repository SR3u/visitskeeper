import {fetchCompositions, fetchProductions, fetchVisits, translatedPersonType} from "./util";
import {
    personAvatarUrlFix,
    createCompositionsDisplay,
    createProductionsDisplay,
    createVisitsDisplay,
    itemName
} from "./ItemViewUtil";
import {Card, CardContent, CardMedia, IconButton, Skeleton, Stack, Typography, useMediaQuery, useTheme} from "@mui/material";
import Box from "@mui/material/Box";
import {PencilIcon, Trash2Icon} from 'lucide-react';
import React, {useEffect} from "react";
import FullscreenImage from "./FullscreenImage";

const PersonView = ({item, selectItemC, setHeader, onEdit, onDelete}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    useEffect(() => {
        setHeader(itemName(item));
    }, [item, setHeader]);
    let visitsDisplay = createVisitsDisplay(selectItemC, (page, pageSize) => fetchVisits({
        page: page, pageSize: pageSize,
        directorId: item?.id, conductorId: item?.id,
        composerId: item?.id,
        artistId: item?.id, attendeeId: item?.id
    }))
    let compositionsDisplay = createCompositionsDisplay(selectItemC,(page, pageSize) => {
        return fetchCompositions({
            page: page, pageSize: pageSize,
            directorId: item?.id, conductorId: item?.id,
            composerId: item?.id,
            artistId: item?.id, attendeeId: item?.id
        })
    })
    let productionsDisplay = createProductionsDisplay(selectItemC,(page, pageSize) => {
        return fetchProductions({
            page: page, pageSize: pageSize,
            directorId: item?.id, conductorId: item?.id,
            composerId: item?.id,
            artistId: item?.id, attendeeId: item?.id
        })
    })

    let avatarSize = isMobile ? 96 : isTablet ? 112 : 128;

    if(!item) {
        return (
            <Card sx={{m: {xs: 1, sm: 2}}}>
                <CardContent>
                    <Stack spacing={2}>
                        <Skeleton variant="rectangular" height={avatarSize + 32} />
                        <Skeleton variant="text" width="60%" />
                        <Skeleton variant="text" width="40%" />
                    </Stack>
                </CardContent>
            </Card>
        )
    }

    if (isMobile) {
        return (
            <Card sx={{m: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
                <Box sx={{display: 'flex', justifyContent: 'center', pt: 2}}>
                    <FullscreenImage src={item?.avatarUrl} alt={itemName(item)}>
                        <CardMedia
                            component="img"
                            sx={{
                                width: avatarSize,
                                height: avatarSize,
                                borderRadius: 2,
                            }}
                            image={personAvatarUrlFix(item?.avatarUrl)}
                            alt={itemName(item)}
                        />
                    </FullscreenImage>
                </Box>
                <CardContent>
                    {(onEdit || onDelete) && (
                        <Box sx={{display: 'flex', justifyContent: 'flex-end'}}>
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
                    <Typography variant="h6" component="div" sx={{textAlign: 'center', mb: 0.5}}>
                        {itemName(item)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{textAlign: 'center', mb: 2}}>
                        {translatedPersonType(item?.type)}
                    </Typography>
                    {compositionsDisplay}
                    {productionsDisplay}
                    {visitsDisplay}
                </CardContent>
            </Card>
        )
    }

    return (
        <Card sx={{m: 2, overflow: 'hidden'}}>
            <CardContent>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 2, mb: 2}}>
                    <Box sx={{flex: 1}}>
                        <Typography variant={isTablet ? 'h6' : 'h5'} component="div" sx={{mb: 0.5}}>
                            {itemName(item)}
                        </Typography>
                        <Typography variant={isTablet ? 'body2' : 'subtitle1'} color="text.secondary">
                            {translatedPersonType(item?.type)}
                        </Typography>
                    </Box>
                    <FullscreenImage src={item?.avatarUrl} alt={itemName(item)}>
                        <CardMedia
                            component="img"
                            sx={{
                                width: avatarSize,
                                height: avatarSize,
                                borderRadius: 2,
                                flexShrink: 0
                            }}
                            image={personAvatarUrlFix(item?.avatarUrl)}
                            alt={itemName(item)}
                        />
                    </FullscreenImage>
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
                {compositionsDisplay}
                {productionsDisplay}
                {visitsDisplay}
            </CardContent>
        </Card>
    )
}

export default PersonView
