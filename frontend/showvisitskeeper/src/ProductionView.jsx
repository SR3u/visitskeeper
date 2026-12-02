import {
    Avatar,
    Box,
    Card,
    CardContent,
    Chip,
    IconButton,
    Stack,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";
import {PencilIcon, Trash2Icon} from 'lucide-react';
import {
    avatarUrlFix,
    createVisitsDisplay,
    itemName
} from "./ItemViewUtil";
import React, {useCallback, useEffect} from "react";
import {fetchVisits} from "./util";
import FullscreenImage from "./FullscreenImage";


const ProductionView = ({item, selectItemC, selectableItem, setHeader, onEdit, onDelete}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    useEffect(() => {
        setHeader(item?.composition?.displayName?.toUpperCase() + " (" + item?.directors?.map(d => d.displayName) + ")");
    }, [item, setHeader]);

    let avatarUrl = item?.avatarUrl ? item?.avatarUrl : item?.composition?.avatarUrl;
    let avatarSize = isMobile ? 80 : isTablet ? 100 : 128;

    let visitsDisplay = createVisitsDisplay(selectItemC, (page, pageSize) => fetchVisits({
        page: page,
        pageSize: pageSize,
        productionId: item?.id
    }));

    let compositionTypeChipClicked = useCallback (() => {
        selectItemC(item?.composition?.type?.id, 'composition_type')
    }, [selectItemC])

    let compositionTitleClicked = useCallback (() => {
        if (item?.composition?.id) {
            selectItemC?.(item?.composition?.id, 'composition')
        }
    }, [selectItemC, item?.composition?.id])

    return (
        <Box sx={{px: {xs: 1, sm: 2, md: 3}, py: {xs: 1, sm: 2}}}>
            {/* Header Card */}
            <Card
                elevation={2}
                sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                    mb: 3,
                    background: theme.palette.mode === 'dark'
                        ? 'linear-gradient(145deg, #1a2027 0%, #2d3748 100%)'
                        : 'linear-gradient(145deg, #f8f9fa 0%, #e9ecef 100%)',
                }}
            >
                <CardContent sx={{p: {xs: 2, sm: 3}}}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: {xs: 'column', sm: 'row'},
                            alignItems: {xs: 'center', sm: 'flex-start'},
                            gap: {xs: 2, sm: 3},
                        }}
                    >
                        {/* Avatar */}
                        {avatarUrl && (
                            <FullscreenImage src={avatarUrl} alt={itemName(item)}>
                                <Avatar
                                    src={avatarUrlFix(avatarUrl)}
                                    alt={itemName(item)}
                                    variant="rounded"
                                    sx={{
                                        width: avatarSize,
                                        height: avatarSize,
                                        boxShadow: 3,
                                        border: '3px solid',
                                        borderColor: theme.palette.mode === 'dark' ? 'grey.700' : 'common.white',
                                    }}
                                />
                            </FullscreenImage>
                        )}

                        {/* Info Section */}
                        <Box sx={{flex: 1, textAlign: {xs: 'center', sm: 'left'}}}>
                            {/* Composition Title */}
                            <Typography
                                variant={isMobile ? 'h6' : 'h5'}
                                component="h2"
                                sx={{
                                    fontWeight: 700,
                                    mb: 0.5,
                                    lineHeight: 1.3,
                                    textAlign: 'inherit',
                                }}
                            >
                                {/* Название произведения кликабельно: переход к произведению */}
                                <Box
                                    component="button"
                                    type="button"
                                    onClick={compositionTitleClicked}
                                    sx={{
                                        background: 'none',
                                        border: 'none',
                                        padding: 0,
                                        margin: 0,
                                        font: 'inherit',
                                        color: 'inherit',
                                        cursor: 'pointer',
                                        textAlign: 'inherit',
                                        '&:hover': {textDecoration: 'underline'},
                                        '&:focus-visible': {
                                            outline: '2px solid',
                                            outlineColor: 'primary.main',
                                            outlineOffset: 2,
                                            borderRadius: 1,
                                        },
                                    }}
                                >
                                    {item?.composition?.displayName}
                                </Box>
                            </Typography>

                            {/* Composition Type */}
                            {item?.composition?.type?.displayName && (
                                <Chip
                                    label={item?.composition?.type?.displayName}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                    onClick={compositionTypeChipClicked}
                                    sx={{mb: 1.5, fontWeight: 500}}
                                />
                            )}

                            {/* Directors */}
                            <Box sx={{mt: 1}}>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        textTransform: 'uppercase',
                                        letterSpacing: 1,
                                        color: 'text.secondary',
                                        fontWeight: 600,
                                        display: 'block',
                                        mb: 0.5,
                                    }}
                                >
                                    {item?.directors?.length > 1 ? 'Режиссёры' : 'Режиссёр'}
                                </Typography>
                                <Stack
                                    direction="row"
                                    spacing={0.5}
                                    useFlexGap
                                    flexWrap="wrap"
                                    sx={{justifyContent: {xs: 'center', sm: 'flex-start'}}}
                                >
                                    {item?.directors?.map(director =>
                                        <Box key={director?.id}>
                                            {selectableItem(director?.id, 'person', director?.displayName)}
                                        </Box>
                                    )}
                                </Stack>
                            </Box>

                            {/* Composers */}
                            {item?.composition?.composers?.length > 0 && (
                                <Box sx={{mt: 1.5}}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            textTransform: 'uppercase',
                                            letterSpacing: 1,
                                            color: 'text.secondary',
                                            fontWeight: 600,
                                            display: 'block',
                                            mb: 0.5,
                                        }}
                                    >
                                        {item?.composition?.composers?.length > 1 ? 'Композиторы' : 'Композитор'}
                                    </Typography>
                                    <Stack
                                        direction="row"
                                        spacing={0.5}
                                        useFlexGap
                                        flexWrap="wrap"
                                        sx={{justifyContent: {xs: 'center', sm: 'flex-start'}}}
                                    >
                                        {item?.composition?.composers?.map(composer =>
                                            <Box key={composer?.id}>
                                                {selectableItem(composer?.id, 'person', composer?.displayName)}
                                            </Box>
                                        )}
                                    </Stack>
                                </Box>
                            )}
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
                </CardContent>
            </Card>

            {/* Visits Section */}
            <Box sx={{mt: 2}}>
                {visitsDisplay}
            </Box>
        </Box>
    );
}

export default ProductionView
