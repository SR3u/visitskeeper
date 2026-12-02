import React, {useState} from "react";
import {Box, Dialog, IconButton} from "@mui/material";
import {XIcon} from "lucide-react";

function mergeSx(base, extra) {
    const list = Array.isArray(base) ? base.flat(Infinity) : [base];
    return [...list.filter((x) => x != null), extra];
}

/**
 * Оборачивает аватар/картинку: по клику (или Enter/Space) открывает её в окне на весь экран.
 * `src` — реальный URL изображения; если он пуст, дочерний элемент рендерится без изменений и не кликабелен.
 */
export default function FullscreenImage({src, alt, children}) {
    const [open, setOpen] = useState(false);

    if (!src) {
        return children;
    }

    const close = () => setOpen(false);

    const child = React.Children.only(children);
    const originalOnClick = child.props?.onClick;
    const originalOnKeyDown = child.props?.onKeyDown;

    const trigger = React.cloneElement(child, {
        onClick: (event) => {
            originalOnClick?.(event);
            event.stopPropagation();
            setOpen(true);
        },
        onKeyDown: (event) => {
            originalOnKeyDown?.(event);
            if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
                event.preventDefault();
                event.stopPropagation();
                setOpen(true);
            }
        },
        sx: mergeSx(child.props?.sx, {cursor: "pointer"}),
        role: "button",
        tabIndex: 0,
        "aria-haspopup": "dialog",
    });

    return (
        <>
            {trigger}
            <Dialog
                open={open}
                onClose={close}
                fullScreen
                aria-label={alt || undefined}
                slotProps={{
                    paper: {
                        sx: {
                            bgcolor: "rgba(0, 0, 0, 0.92)",
                            backgroundImage: "none",
                            boxShadow: "none",
                            m: 0,
                            overflow: "hidden",
                        },
                    },
                }}
            >
                <Box
                    sx={{
                        position: "relative",
                        width: "100vw",
                        height: "100vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        p: {xs: 2, sm: 4},
                    }}
                >
                    <Box
                        component="img"
                        src={src}
                        alt={alt || ""}
                        sx={{
                            maxWidth: "100%",
                            maxHeight: "100%",
                            objectFit: "contain",
                            display: "block",
                        }}
                    />
                    <IconButton
                        aria-label="Закрыть"
                        onClick={close}
                        sx={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            color: "common.white",
                            bgcolor: "rgba(0, 0, 0, 0.5)",
                            "&:hover": {bgcolor: "rgba(0, 0, 0, 0.7)"},
                        }}
                    >
                        <XIcon/>
                    </IconButton>
                </Box>
            </Dialog>
        </>
    );
}
