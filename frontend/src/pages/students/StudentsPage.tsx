import { useEffect, useMemo, useState } from 'react';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { DataGrid, GridColDef, ruRU } from '@mui/x-data-grid';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '@/entities/student/api/studentApi';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';
import { Alert, Snackbar } from '@mui/material';

export function StudentsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (location.state?.showDeleteSuccess) {
      const studentName = location.state.studentName || 'Студент';
      setSuccessMessage(`${studentName} успешно удален`);
      
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);
  
  const q = useQuery({
    queryKey: ['students'],
    queryFn: async () => studentApi.list()
  });

  const rows = useMemo(() => {
    const list = q.data ?? [];
    return list.map((s, idx) => ({
      id: s.id,
      no: idx + 1,
      lastname: s.lastname ?? '',
      firstname: s.firstname ?? '',
      platoon: s.platoon ?? '',
      department: s.department ?? ''
    }));
  }, [q.data]);

  const columns = useMemo<GridColDef[]>(
    () => [
      {
        field: 'no', 
        headerName: '№', 
        width: 90,
        valueGetter: (params) => {
          const page = params.api.state.pagination.paginationModel.page;
          const pageSize = params.api.state.pagination.paginationModel.pageSize;
          const rowIndex = params.api.getRowIndexRelativeToVisibleRows(params.id);
        
          return page * pageSize + (rowIndex + 1);
        },
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: 'lastname',
        headerName: 'Фамилия',
        flex: 1,
        minWidth: 180,
        renderCell: (params) => (
          <Typography
            sx={{ cursor: 'pointer', fontWeight: 700 }}
            onClick={() => navigate(`/students/${params.row.id}`)}
          >
            {params.value}
          </Typography>
        )
      },
      {
        field: 'firstname',
        headerName: 'Имя',
        flex: 1,
        minWidth: 180,
        renderCell: (params) => (
          <Typography
            sx={{ cursor: 'pointer', fontWeight: 700 }}
            onClick={() => navigate(`/students/${params.row.id}`)}
          >
            {params.value}
          </Typography>
        )
      },
      { field: 'platoon', headerName: 'Взвод', width: 140 },
      { field: 'department', headerName: 'Отделение', width: 160 }
    ],
    [navigate]
  );

  const handleCloseSuccess = () => {
    setSuccessMessage(null);
  };

  if (q.isLoading) return <LoadingScreen />;

  return (
    <>
      <Stack spacing={2.5}>
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Список студентов
          </Typography>

          <div style={{ height: '73vh', width: '100%' }}>
            <DataGrid
              rows={rows}
              columns={columns}
              disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50, 100]}
              localeText={ruRU.components.MuiDataGrid.defaultProps.localeText}
              initialState={{
                sorting: {
                  sortModel: [{field: 'lastname', sort: 'asc'}]
                },
                pagination: {
                  paginationModel: {
                    pageSize: 25
                  }
                }
              }}
              sx={{
                border: '1px solid rgba(255,255,255,0.08)',
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: 'rgba(255,255,255,0.04)'
                }
              }}
            />
          </div>
        </Paper>
      </Stack>

      {/* Уведомление об успешном удалении */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={3000}
        onClose={handleCloseSuccess}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSuccess} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
