
"use client";

import { useCallback, useState } from "react";
import { Snackbar, Alert } from "@mui/material";

type ToastType = "success" | "error" | "info";

interface ToastState {
    open: boolean;
    message: string;
    type: ToastType;
    duration: number;
}

export const useToast = () => {
    const [toast, setToast] = useState<ToastState>({
        open: false,
        message: "",
        type: "info",
        duration: 5000,
    });

    const showToast = useCallback(
        (message: string, type: ToastType, duration: number) => {
            setToast({
                open: true,
                message,
                type,
                duration,
            });
        },
        []
    );

    const closeToast = () => {
        setToast((prev) => ({ ...prev, open: false }));
    };

    const ToastProvider = (
        <Snackbar
            open={toast.open}
            autoHideDuration={toast.duration}
            onClose={closeToast}
            anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
            }}
        >
            <Alert
                onClose={closeToast}
                severity={toast.type}
                variant="filled"
                sx={{
                    width: "100%",
                    direction: "rtl",
                    fontFamily: "inherit",
                    borderRadius: 2,
                }}
            >
                {toast.message}
            </Alert>
        </Snackbar>
    );

    return {
        success: (message: string, duration = 5000) =>
            showToast(message, "success", duration),

        error: (message: string, duration = 10000) =>
            showToast(message, "error", duration),

        info: (message: string, duration = 5000) =>
            showToast(message, "info", duration),

        ToastProvider,
    };
};
