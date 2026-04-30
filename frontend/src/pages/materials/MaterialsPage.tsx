import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import AddRounded from '@mui/icons-material/AddRounded';
import FolderRounded from '@mui/icons-material/FolderRounded';
import Paper from '@mui/material/Paper';
import { useQuery } from '@tanstack/react-query';
import { itemsApi } from '@/entities/section/api/itemsApi';
import { sectionApi } from '@/entities/section/api/sectionApi';
import { normalizeItemsResponse } from '@/shared/lib/normalize';
import { SectionCard } from '@/shared/ui/SectionCard';
import { MaterialCard } from '@/entities/material/ui/MaterialCard';
import { BreadcrumbsPath } from '@/shared/ui/BreadcrumbsPath';
import { useAuthStore } from '@/entities/auth/model/authStore';
import { hasRole } from '@/entities/auth/lib/roles';
import { CreateSectionDialog } from '@/features/materials/create-section/CreateSectionDialog';
import { CreateMaterialDialog } from '@/features/materials/create-material/CreateMaterialDialog';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';
import { EmptyState } from '@/shared/ui/EmptyState';

export function MaterialsPage() {
  const { sectionId } = useParams<{ sectionId?: string }>();
  const navigate = useNavigate();

  const roles = useAuthStore((s) => s.roles);
  const isAdmin = hasRole(roles, 'admin');

  const [createSectionOpen, setCreateSectionOpen] = useState(false);
  const [createMaterialOpen, setCreateMaterialOpen] = useState(false);

  const itemsQuery = useQuery({
    queryKey: ['items', sectionId ?? 'root'],
    queryFn: async () => {
      const data = sectionId ? await itemsApi.getBySection(sectionId) : await itemsApi.getRoot();
      return normalizeItemsResponse(data);
    }
  });

  const pathQuery = useQuery({
    queryKey: ['path', sectionId ?? 'root'],
    queryFn: async () => (sectionId ? await sectionApi.getPath(sectionId) : []),
    enabled: Boolean(sectionId)
  });

  const sections = useMemo(() => {
    const list = itemsQuery.data?.sections ?? [];
    return [...list].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  }, [itemsQuery.data?.sections]);

  const materials = useMemo(() => {
    const list = itemsQuery.data?.materials ?? [];
    return [...list].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  }, [itemsQuery.data?.materials]);

  const pathParts = useMemo(() => {
    const raw = pathQuery.data ?? [];
    return raw.map((p) => ({ id: p.id, label: p.name }));
  }, [pathQuery.data]);

  if (itemsQuery.isLoading) return <LoadingScreen />;

  return (
    <Stack spacing={2.5} sx={{maxWidth:'1100px',margin:'0 auto'}}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Box sx={{ flex: 1 }}>
          <BreadcrumbsPath
            parts={pathParts}
            onRootClick={() => navigate('/materials')}
            onPartClick={(id) => navigate(`/materials/section/${id}`)}
          />
        </Box>

        {isAdmin && (
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<FolderRounded />}
              onClick={() => setCreateSectionOpen(true)}
            >
              Создать секцию
            </Button>
            {sectionId && <>
              <Button
                variant="contained"
                startIcon={<AddRounded />}
                onClick={() => setCreateMaterialOpen(true)}
              >
                Создать материал
              </Button>
            </>}
          </Stack>
        )}
      </Stack>

      <Paper sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          {sections.map((s) => (
            <SectionCard
              key={s.id}
              name={s.name}
              onClick={() => navigate(`/materials/section/${s.id}`)}
              showDelete={isAdmin}
              sectionId={s.id}
              afterDeleted={() => itemsQuery.refetch()}
            />
          ))}

          {materials.map((m) => (
            <MaterialCard
              key={m.id}
              material={m}
              onClick={() => navigate(`/materials/material/${m.id}`)}
              showDelete={isAdmin}
              afterDeleted={() => itemsQuery.refetch()}
            />
          ))}

          {sections.length === 0 && materials.length === 0 && (
            <EmptyState
              title="Пусто"
              description="В этом разделе нет материалов."
            />
          )}
        </Stack>
      </Paper>

      {isAdmin && (
        <>
          <CreateSectionDialog
            open={createSectionOpen}
            onClose={() => setCreateSectionOpen(false)}
            parentId={sectionId ?? null}
            afterCreated={() => itemsQuery.refetch()}
          />
          <CreateMaterialDialog
            open={createMaterialOpen}
            onClose={() => setCreateMaterialOpen(false)}
            sectionId={sectionId ?? null}
            afterCreated={() => itemsQuery.refetch()}
          />
        </>
      )}
    </Stack>
  );
}
