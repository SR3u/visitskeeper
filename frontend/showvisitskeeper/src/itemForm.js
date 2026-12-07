/** Общие построение начальной формы и payload для редактора и слияния. */

export const toLower = (value) => String(value ?? '').toLowerCase();

export const removeWhitespacesAndPunctuation = (value) => (
    String(value ?? '').replace(/[\s\p{P}]/gu, '')
);

export const shortNameFromFullName = (fullName) => (
    removeWhitespacesAndPunctuation(toLower(fullName))
);

export const initialFormFor = (kind, item) => {
    switch (kind) {
        case 'person':
            return {
                type: item?.type || 'COMPOSER',
                shortName: item?.shortName || '',
                fullName: item?.fullName || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'venue':
            return {
                shortName: item?.shortName || '',
                fullName: item?.fullName || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'composition_type':
            return {
                value: item?.value || item?.shortName || '',
                shortName: item?.shortName || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'composition':
            return {
                name: item?.name || '',
                fullName: item?.fullName || '',
                type: item?.type || null,
                composers: item?.composers || [],
                avatarUrl: item?.avatarUrl || '',
            };
        case 'production':
            return {
                composition: item?.composition || null,
                directors: item?.directors || [],
                notes: item?.notes || '',
                avatarUrl: item?.avatarUrl || '',
            };
        case 'visit':
            return {
                date: item?.date || '',
                venue: item?.venue || null,
                conductor: item?.conductor || null,
                productions: item?.productions || [],
                attendees: item?.attendees || [],
                artists: item?.artists || [],
                ticketPrice: item?.ticketPrice ?? '',
                notes: item?.notes || '',
            };
        default:
            return {};
    }
};

export const buildPayloadForKind = (kind, form) => {
    switch (kind) {
        case 'person':
            return {
                type: form.type,
                shortName: form.shortName,
                fullName: form.fullName,
                avatarUrl: form.avatarUrl,
            };
        case 'venue':
            return {
                shortName: form.shortName,
                fullName: form.fullName,
                avatarUrl: form.avatarUrl,
            };
        case 'composition_type':
            return {
                value: form.value,
                shortName: form.shortName,
                avatarUrl: form.avatarUrl,
            };
        case 'composition':
            return {
                name: form.name,
                fullName: form.fullName,
                typeId: form.type ? form.type.id : null,
                composerIds: (form.composers || []).map(p => p?.id),
                avatarUrl: form.avatarUrl,
            };
        case 'production':
            return {
                compositionId: form.composition ? form.composition.id : null,
                directorIds: (form.directors || []).map(p => p?.id),
                notes: form.notes,
                avatarUrl: form.avatarUrl,
            };
        case 'visit':
            return {
                date: form.date || null,
                venueId: form.venue ? form.venue.id : null,
                conductorId: form.conductor ? form.conductor.id : null,
                productionIds: (form.productions || []).map(p => p?.id),
                attendeeIds: (form.attendees || []).map(p => p?.id),
                artistIds: (form.artists || []).map(p => p?.id),
                ticketPrice: form.ticketPrice === '' ? null : form.ticketPrice,
                notes: form.notes,
            };
        default:
            return {};
    }
};
