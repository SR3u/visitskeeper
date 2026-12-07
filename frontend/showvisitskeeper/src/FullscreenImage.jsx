import React, {useRef, useState} from "react";
import {Box, Dialog, IconButton} from "@mui/material";
import {XIcon} from "lucide-react";
import {TransformComponent, TransformWrapper} from "react-zoom-pan-pinch";
import {imageSrc} from "./imageUtils";

function mergeSx(base, extra) {
    const list = Array.isArray(base) ? base.flat(Infinity) : [base];
    return [...list.filter((x) => x != null), extra];
}

/**
 * Оборачивает аватар/картинку: по клику (или Enter/Space) открывает её в окне на весь экран.
 * `src` — реальный URL изображения; если он пуст, дочерний элемент рендерится без изменений и не кликабелен.
 *
 * В окне на весь экран:
 *  - зум колёсиком мыши (десктоп) и жестом pinch двумя пальцами (телефон);
 *  - панорамирование перетаскиванием: мышью (десктоп) / пальцем (телефон);
 *  - кнопка закрытия всегда видна; закрытие кнопкой, клавишей Esc;
 *  - клик/тап вне изображения работает как кнопка закрытия.
 */
export default function FullscreenImage({src, alt, children}) {
    const [open, setOpen] = useState(false);
    const draggingRef = useRef(false);

    if (!src) {
        return children;
    }

    const close = () => setOpen(false);

    const endDrag = () => {
        // не закрывать по клику, если это было перетаскивание
        setTimeout(() => {
            draggingRef.current = false;
        }, 0);
    };

    const onBackgroundClick = (event) => {
        if (draggingRef.current) {
            draggingRef.current = false;
            return;
        }
        // клик вне изображения (и вне кнопки закрытия) работает как закрытие
        const target = event.target;
        const onImage = target instanceof Element && target.closest("img");
        if (!onImage) {
            close();
        }
    };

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
                {/* кликабельная область; клик вне изображения закрывает окно */}
                <Box
                    sx={{position: "absolute", inset: 0, overflow: "hidden"}}
                    onClick={onBackgroundClick}
                >
                    <TransformWrapper
                        initialScale={1}
                        minScale={1}
                        maxScale={8}
                        centerOnInit
                        wheel={{step: 0.15}}
                        pinch={{step: 1.5, allowPanning: false}}
                        panning={{velocityDisabled: true}}
                        doubleClick={{disabled: true}}
                        smooth={false}
                        zoomAnimation={{animationTime: 200}}
                        onPanningStart={() => {
                            draggingRef.current = true;
                        }}
                        onPanningStop={endDrag}
                        onPinchStart={() => {
                            draggingRef.current = true;
                        }}
                        onPinchStop={endDrag}
                    >
                        <TransformComponent
                            wrapperStyle={{width: "100%", height: "100%"}}
                            contentStyle={{
                                width: "100%",
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Box
                                component="img"
                                src={imageSrc(src)}
                                alt={alt || ""}
                                draggable={false}
                                sx={{
                                    maxWidth: "calc(100vw - 32px)",
                                    maxHeight: "calc(100vh - 32px)",
                                    objectFit: "contain",
                                    display: "block",
                                    userSelect: "none",
                                }}
                            />
                        </TransformComponent>
                    </TransformWrapper>
                </Box>

                {/* кнопка закрытия всегда видна, вне трансформируемой области */}
                <IconButton
                    aria-label="Закрыть"
                    onClick={(event) => {
                        event.stopPropagation();
                        close();
                    }}
                    sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        zIndex: 10,
                        color: "common.white",
                        bgcolor: "rgba(0, 0, 0, 0.5)",
                        "&:hover": {bgcolor: "rgba(0, 0, 0, 0.7)"},
                    }}
                >
                    <XIcon/>
                </IconButton>
            </Dialog>
        </>
    );
}
