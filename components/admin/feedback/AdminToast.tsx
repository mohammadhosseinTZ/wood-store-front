'use client';

import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

export type AdminToastSeverity = 'success' | 'error' | 'warning' | 'info';

type Props = {
  open: boolean;
  message: string;
  severity?: AdminToastSeverity;
  onClose: () => void;
};

export default function AdminToast({
  open,
  message,
  severity = 'success',
  onClose,
}: Props) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={5000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        severity={severity}
        variant="filled"
        onClose={onClose}
        sx={{
          width: '100%',
          fontFamily: 'var(--font-family)',
          textAlign: 'right',
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
