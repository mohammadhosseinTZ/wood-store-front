import {
  Box,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

export default function TableSkelton({ hasInfoBox = false }: { hasInfoBox?: boolean }) {
  const columns = [
    { id: "1", label: "skeleton" },
    { id: "2", label: "skeleton" },
    { id: "3", label: "skeleton" },
    { id: "4", label: "skeleton" },
    { id: "5", label: "skeleton" },
  ];

  return (
    <Box>
      {hasInfoBox && <Skeleton
        variant="rectangular"
        animation="wave"
        sx={{
          width: "100%",
          height: "60px",
          borderRadius: "4px",
          marginBottom: "20px"
        }}
      />}


      <Paper
        elevation={0}
        sx={{
          width: "100%",
          overflow: "hidden",
          marginTop: "20px",
          marginBottom: "50px",
          boxShadow: "none",
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            {/* --- Table Head --- */}
            <TableHead>
              <TableRow
                sx={{
                  backgroundColor: "var(--ColorBrand-100)",
                }}
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.id + new Date()}
                    align={"left"}
                    sx={{
                      fontWeight: "bold",
                      color: "var(--Nuetral-950)",
                      padding: "15px",
                    }}
                  >
                    <Skeleton
                      variant="rectangular"
                      animation="wave"
                      sx={{
                        width: "110px",
                        height: "20px",
                        borderRadius: "4px",
                      }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            {/* --- Table Body --- */}
            <TableBody>
              {Array.from({ length: 5 }).map((el, rowIndex) => {
                return (
                  <TableRow
                    key={rowIndex}
                    sx={{
                      color: "var(--Nuetral-950)",
                      backgroundColor:
                        rowIndex % 2 != 0 ? "var(--ColorBrand-100)" : "white",
                    }}
                  >
                    {Array.from({ length: 5 }).map((el, rowIndex) => {
                      return (
                        <TableCell align="left" key={rowIndex}>
                          <Skeleton
                            variant="rectangular"
                            animation="wave"
                            sx={{
                              width: "110px",
                              height: "20px",
                              borderRadius: "4px",
                            }}
                          />
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
