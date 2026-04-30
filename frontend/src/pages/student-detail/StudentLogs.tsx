import { MaterialViewLog } from "@/entities/stats/model/types";
import { LoadingScreen } from "@/shared/ui/LoadingScreen";
import { Chip, Paper, Typography } from "@mui/material";
import { formatDate } from '@/shared/lib/format';
import { DataGrid, GridColDef, ruRU } from "@mui/x-data-grid";

interface StudentLogsProps {
    logs: MaterialViewLog[] | undefined
}

const columns: GridColDef<MaterialViewLog>[] = [
  { 
    field: 'material_title', 
    headerName: 'Материал', 
    flex: 1,
    renderCell: (params) => (
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {params.value}
      </Typography>
    ),
    sortingOrder: ['asc', 'desc']
  },
  { 
    field: 'viewed_at', 
    headerName: 'Дата', 
    width: 150,
    valueGetter: (value) => value.row.viewed_at,
    renderCell: (value) => formatDate(value.row.viewed_at).date,
    sortingOrder: ['desc', 'asc']
  },
  { 
    field: 'first_view', 
    headerName: 'Первый просмотр', 
    width: 180,
    valueGetter: (value) => value.row.first_view,
    renderCell: (value) => formatDate(value.row.first_view).time,
    sortingOrder: ['asc', 'desc']
  },
  { 
    field: 'last_view', 
    headerName: 'Последний просмотр', 
    width: 180,
    valueGetter: (value) => value.row.last_view,
    renderCell: (value) => formatDate(value.row.last_view).time,
    sortingOrder: ['asc', 'desc']
  },
  { 
    field: 'views_count', 
    headerName: 'Просмотры', 
    width: 120, 
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <Chip 
        label={params.row.views_count} 
        size="small" 
        color="primary" 
        variant="outlined" 
        sx={{ fontWeight: 'bold' }} 
      />
    ),
    valueGetter: (value) => value.row.views_count,
    sortingOrder: ['desc', 'asc']
  },
];

export function StudentLogs({ logs }: StudentLogsProps) {
    if (!logs) return <LoadingScreen minHeight='20vh' />;

    return (
        <Paper variant="outlined">
            <DataGrid
                rows={logs}
                columns={columns}
                getRowId={(row) => `${row.material_id}-${row.viewed_at.getTime()}`}
                pageSizeOptions={[25, 50, 100]}
                initialState={{
                    pagination: { paginationModel: { pageSize: 25 } },
                    sorting: { sortModel: [{field: 'viewed_at', sort: 'desc'}] },
                }}
                disableRowSelectionOnClick
                sx={{
                    border: 0,
                    '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: 'action.hover',
                    },
                }}
                localeText={{
                    ...ruRU.components.MuiDataGrid.defaultProps.localeText,
                    noRowsLabel: 'Записей не найдено',
                }}
            />
        </Paper>
    );
}
