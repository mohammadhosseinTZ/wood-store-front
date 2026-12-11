"use client";

import * as React from "react";
import {
  TableContainer,
  Paper,
  Button,
  Box,
  Typography,
  Skeleton,
} from "@mui/material";
import { TTableProps } from "@/types/general-types";

import TablePagination from "./TablePagination";
import { DataGrid, GridSortModel } from '@mui/x-data-grid';

const getRowClassName = (params: any) => {

  if (String(params.id).includes("detail")) {
    return "details-row"
  }

  if (params.indexRelativeToCurrentPage % 2 === 0) {
    return 'even-row';
  }
  return 'odd-row';
};

function DynamicTable<T extends { id: number | string }>({
  columns,
  rows,
  paginateCount = 1,
  page = 0,
  setPage,
  hidePagination = false,
  autoHeight = false,


}: TTableProps<T>) {

  const stateAfterFilter = rows;
  const [sortModel, setSortModel] = React.useState<GridSortModel>([]);


  const rowsPerPage = Number(process.env.NEXT_PUBLIC_DATA_GRID_PAGE_SIZE);


  return (
    <>

      {/* TABLE --------- */}
      {

        stateAfterFilter.length > 0
          ?
          <Paper
            elevation={0}

            sx={{
              boxShadow: "none !important",
              borderRadius: "var(--radius--card)",
              outline: "none",
              background:"transparent",
              border: "none",
              overflow: "auto",
              fontFamily: "var(--font-family)",

              "& *:not(.material-symbols-rounded):not(.material-symbols-outlined):not(.material-symbols-sharp)": {
                fontFamily: "var(--font-family) !important",
              },

              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "var(--color-primary)",
                color: "var(--color-primary)",
                borderBottom: "none",
                fontWeight: 700,
              },

              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: 700,
              },

              "& .MuiDataGrid-row.even-row": {
                backgroundColor: "#F2C46A",
              },



              "& .MuiDataGrid-row:hover": {
                backgroundColor: "var(--color-muted)",
              },

              "& .MuiDataGrid-cell": {
                borderBottom: "1px solid var(--color-muted)",
                fontSize: "13px",
                color: "var(--color-primary)",
              },

              "& .MuiDataGrid-columnSeparator": {
                color: "rgba(255,255,255,0.2)",
              },


              "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-cell:focus": {
                outline: "none",
              },

              "& .MuiDataGrid-row.Mui-selected": {
                backgroundColor: "#F2C46A",
              },



              "&>div": {
                minWidth: "1000px",
              },
            }}

          >
            <TableContainer  >


              <DataGrid
                rows={rows}
                columns={columns}
                disableColumnMenu={true}
                initialState={{
                  // pagination: {
                  //   paginationModel: { page: 0, pageSize: rowsPerPage },
                  // },
                }}
                // Enable client-side sorting
                sortingMode="client"
                sortModel={sortModel}
                onSortModelChange={setSortModel}
                getRowClassName={getRowClassName}

                localeText={{
                  // Tooltip دکمه سورت صعودی
                  columnHeaderSortIconLabel: 'مرتب‌سازی | صعودی و نزولی',

                }}

                hideFooter
                disableRowSelectionOnClick
                getRowHeight={(params) =>
                  autoHeight || params.model.isDetailRow ? "auto" : 52
                }

                sx={{
                  boxShadow: "nonne !important",
                  borderRadius: "10px",
                  outline: "none",
                  border: "none",
                  overflow: "auto",
                  "&>div": {
                    minWidth: "1000px"
                  },

                  // عنوان ستون‌ها و مقدار ردیف‌ها هر دو راست‌چین باشند
                  "& .MuiDataGrid-columnHeaderTitleContainer": {
                    justifyContent: "flex-start",
                  },

                  // وسط‌چین شدن عمودی مقادیر داخل سلول‌ها
                  "& .MuiDataGrid-cell": {
                    display: "flex",
                    alignItems: "center",
                    textAlign: "right",
                    lineHeight: 1.6,
                  },
                  "& .MuiDataGrid-cell.MuiDataGrid-cell--textLeft, & .MuiDataGrid-cell.MuiDataGrid-cell--textRight, & .MuiDataGrid-cell.MuiDataGrid-cell--textCenter": {
                    justifyContent: "flex-start",
                    textAlign: "right",
                  },
                }}
                slotProps={{

                  footer: {
                    sx: {
                      '&': {
                        display: 'none'
                      },
                      '& .MuiTablePagination-actions': {
                        display: 'none',
                      },
                      '& .MuiDataGrid-pagination-right': {
                        display: 'none',
                      },

                    },
                  },
                }}

              />

            </TableContainer>

            {/* --- Pagination --- */}
            {!hidePagination && setPage && (
              <TablePagination page={page} paginateCount={paginateCount} rowsPerPage={rowsPerPage} setPage={setPage} stateAfterFilter={stateAfterFilter} />
            )}

          </Paper>
          :
          <Box sx={{ marginTop: "100px" }}>
            <Box
              sx={{ display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "row-reverse", gap: "10px", fontSize: "22px", "&>span": { fontSize: "35px" } }}
            >داده‌ای برای نمایش وجود ندارد!  <span className="material-symbols-rounded">
                search_off    </span>
            </Box>
            {/* <Button onClick={handleClearFilter} sx={{ marginLeft: "36px", fontSize: "17px", color: "var(--Blue-500)", textDecoration: "underline" }}> تلاش مجدد</Button> */}
          </Box>
      }
    </>
  );
}
export default DynamicTable