import { Box } from "@mui/material"
import styles from "./styles.module.css"

export default function MenuMobile({ open, children }: { open: boolean; children: React.ReactNode }) {
    return <Box className={`${styles.mobileMenuWrapper} ${open ? styles.active : ''}`}>
        {children}
    </Box>
}
