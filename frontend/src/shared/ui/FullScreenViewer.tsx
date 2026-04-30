import React from 'react';
import Dialog from '@mui/material/Dialog';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';

type FullScreenViewerRenderCtx = {
  close: () => void;
  contentHeight: string;
  headerHeight: number;
};

export type FullScreenViewerProps<TProps extends object> = {
  /** Заголовок в хедере (опционально) */
  title?: React.ReactNode;

  /** Высота хедера (px). По умолчанию 48 */
  headerHeight?: number;

  /** Controlled mode */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  /** Как выглядит то, по чему кликают чтобы открыть fullscreen */
  trigger: React.ReactNode;

  /** Открывать по клику или по даблклику */
  openOn?: 'click' | 'doubleClick';

  /** Пропсы для контента (любые) */
  contentProps?: TProps;

  /**
   * Рендер содержимого.
   * Тут ты возвращаешь любой компонент (PDF, IMG, что угодно) и используешь contentProps.
   */
  renderContent: (props: TProps | undefined, ctx: FullScreenViewerRenderCtx) => React.ReactNode;

  /** Стили/настройки fullscreen окна */
  dialogPaperSx?: any;

  triggerAlign?: 'left' | 'center' | 'right';
};

export function FullScreenViewer<TProps extends object>(props: FullScreenViewerProps<TProps>) {
  const {
    title,
    headerHeight = 48,
    open: openControlled,
    onOpenChange,
    trigger,
    openOn = 'doubleClick',
    contentProps,
    renderContent,
    dialogPaperSx,
    triggerAlign = 'center',
  } = props;

  const justifyMap = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end'
  } as const;

  const [openUncontrolled, setOpenUncontrolled] = React.useState(false);
  const theme = useTheme();

  const isControlled = typeof openControlled === 'boolean' && !!onOpenChange;
  const open = isControlled ? (openControlled as boolean) : openUncontrolled;

  const setOpen = (next: boolean) => {
    if (isControlled) onOpenChange?.(next);
    else setOpenUncontrolled(next);
  };

  const close = () => setOpen(false);
  const openIt = () => setOpen(true);

  const triggerHandlers =
    openOn === 'click'
      ? { onClick: openIt }
      : { onDoubleClick: openIt };

  const contentHeight = `calc(100vh - ${headerHeight}px)`;

  return (
    <>
      {/* Trigger */}
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: justifyMap[triggerAlign]
        }}
        {...triggerHandlers}
      >
        {trigger}
      </Box>

      {/* Fullscreen */}
      <Dialog
        fullScreen
        open={open}
        onClose={close}
        PaperProps={{
          sx: {
            m: 0,
            bgcolor: '#101010',
            overflow: 'hidden',
            ...(dialogPaperSx || {})
          }
        }}
      >
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            bgcolor: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Toolbar variant="dense" sx={{ minHeight: headerHeight }}>
            {title && <Typography sx={{ fontSize: 14, opacity: 0.9 }}>{title}</Typography>}

            <Box sx={{ flex: 1 }} />

            <IconButton onClick={close} size="small" aria-label="close">
              <CloseIcon htmlColor={theme.palette.grey[200]} />
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Spacer чтобы контент не залезал под header */}
        <Toolbar variant="dense" sx={{ minHeight: headerHeight }} />

        {/* Content area */}
        <div
          className='local-dark-scroll'
          style={{
            height: contentHeight,
            overflow: 'auto',
            padding: 16,
            boxSizing: 'border-box',
          }}  
        >
          {renderContent(contentProps, { close, contentHeight, headerHeight })}
        </div>
      </Dialog>
    </>
  );
}