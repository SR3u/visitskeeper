import React, {useCallback, useEffect, useState} from 'react';
import {Box, Dialog, DialogContent, DialogTitle, IconButton, Stack, Typography} from '@mui/material';
import {PlusIcon, XIcon} from 'lucide-react';
import SortCriterionDialog from './SortCriterionDialog';
import {
    fieldLabel,
    loadSortSettings,
    saveSortSettings,
    SORT_SECTIONS,
} from './sortSettings';

/**
 * Окно настройки сортировки объектов.
 * Для каждого поиска — свой список критериев в виде чипов с кнопкой удаления
 * и кнопкой «+», открывающей окно выбора поля и порядка.
 */
const SortSettingsDialog = ({open, onClose}) => {
    const [settings, setSettings] = useState(() => loadSortSettings());
    const [activeSection, setActiveSection] = useState(null);

    useEffect(() => {
        if (open) {
            setSettings(loadSortSettings());
            setActiveSection(null);
        }
    }, [open]);

    const updateCriteria = useCallback((sectionKey, updater) => {
        setSettings(prev => saveSortSettings({
            ...prev,
            [sectionKey]: updater(prev[sectionKey] || []),
        }));
    }, []);

    const handleAdd = useCallback((criterion) => {
        if (!activeSection) return;
        updateCriteria(activeSection, list => [...list, criterion]);
    }, [activeSection, updateCriteria]);

    return (
        <>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <span>Настройка сортировки объектов</span>
                        <IconButton onClick={onClose} aria-label="close"><XIcon/></IconButton>
                    </Stack>
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2}>
                        {SORT_SECTIONS.map(section => {
                            const criteria = settings[section.key] || [];
                            return (
                                <Box key={section.key}>
                                    <Typography variant="subtitle2">{section.label}</Typography>
                                    <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', mt: 0.5}}>
                                        {criteria.map((criterion, index) => (
                                            <Box key={`${criterion.field}:${criterion.order}:${index}`} sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 0.5,
                                                px: 1,
                                                py: 0.5,
                                                borderRadius: 1,
                                                bgcolor: 'action.hover',
                                            }}>
                                                <span>{fieldLabel(criterion.field)} {criterion.order === 'desc' ? '↓' : '↑'}</span>
                                                <IconButton
                                                    size="small"
                                                    aria-label={`Удалить ${fieldLabel(criterion.field)}`}
                                                    onClick={() => updateCriteria(section.key,
                                                        list => list.filter((_, i) => i !== index))}
                                                >
                                                    <XIcon size={14}/>
                                                </IconButton>
                                            </Box>
                                        ))}
                                        <IconButton
                                            size="small"
                                            aria-label={`Добавить сортировку: ${section.label}`}
                                            onClick={() => setActiveSection(section.key)}
                                        >
                                            <PlusIcon/>
                                        </IconButton>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
                                        {criteria.length === 0
                                            ? `По умолчанию: ${section.defaultLabel}`
                                            : 'Критерии применяются по порядку, сверху вниз'}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Stack>
                </DialogContent>
            </Dialog>
            <SortCriterionDialog
                open={activeSection !== null}
                sectionKey={activeSection}
                onClose={() => setActiveSection(null)}
                onAdd={handleAdd}
            />
        </>
    );
};

export default SortSettingsDialog;
