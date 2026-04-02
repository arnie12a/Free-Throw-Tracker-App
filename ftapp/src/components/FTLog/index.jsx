import React, { useEffect, useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  useMediaQuery,
} from '@mui/material';
import { collection, getDocs, doc, deleteDoc, setDoc, query, where, orderBy } from 'firebase/firestore';
import { useTheme } from '@mui/material/styles';
import { db } from '../firebase/firebase';
import { useAuth } from '../contexts/authContext';

export default function FTLog() {
  const [FTSessions, setFTSessions] = useState([]);
  const { currentUser } = useAuth();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [editFTMade, setEditFTMade] = useState('');
  const [editFTAttempted, setEditFTAttempted] = useState('');
  const [editSessionType, setEditSessionType] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const getFTSession = async () => {
    const specificUID = currentUser.uid;
    const q = query(
      collection(db, 'ftsessions'),
      where('uid', '==', specificUID),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const sessions = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setFTSessions(sessions);
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, 'ftsessions', id));
    setDeleteModalOpen(false);
    getFTSession();
  };

  const handleEditSubmit = async () => {
    if (editFTAttempted >= editFTMade) {
      await setDoc(doc(db, 'ftsessions', currentSession.id), {
        ...currentSession,
        ftAttempted: editFTAttempted,
        ftMade: editFTMade,
        percentage: Math.round((editFTMade / editFTAttempted) * 100),
        sessionType: editSessionType,
      });
      setEditModalOpen(false);
      getFTSession();
    }
  };

  useEffect(() => {
    getFTSession();
  }, []);

  return (
    <div className="min-h-screen p-4 pt-20" style={{ backgroundColor: '#2E2E3A' }}>
      
      <Paper
        sx={{
          width: '100%',
          overflow: 'hidden',
          backgroundColor: 'rgba(46,46,58,0.9)',
          backdropFilter: 'blur(8px)',
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#BBB8B2',
        }}
      >
        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#1f1f27' }}>
                {['Date', 'FT Made', 'FT Attempted', 'Session Type', 'Actions'].map((header) => (
                  <TableCell
                    key={header}
                    align="center"
                    sx={{
                      backgroundColor: '#1f1f27',
                      color: '#DE9151',
                      fontWeight: 'bold',
                      fontSize: '1rem',
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {FTSessions.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((session) => (
                <TableRow
                  hover
                  key={session.id}
                  sx={{
                    backgroundColor: '#2E2E3A',
                    '&:hover': { backgroundColor: '#3a3a48' },
                  }}
                >
                  <TableCell align="center" sx={{ color: '#BBB8B2' }}>{session.date}</TableCell>
                  <TableCell align="center" sx={{ color: '#BBB8B2' }}>{session.ftMade}</TableCell>
                  <TableCell align="center" sx={{ color: '#BBB8B2' }}>{session.ftAttempted}</TableCell>
                  <TableCell align="center" sx={{ color: '#BBB8B2' }}>{session.sessionType}</TableCell>

                  <TableCell align="center">
                    <Button
                      onClick={() => {
                        setCurrentSession(session);
                        setEditFTMade(session.ftMade);
                        setEditFTAttempted(session.ftAttempted);
                        setEditSessionType(session.sessionType);
                        setEditModalOpen(true);
                      }}
                      sx={{
                        color: '#DE9151',
                        '&:hover': { color: '#BC5D2E' },
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      onClick={() => {
                        setCurrentSession(session);
                        setDeleteModalOpen(true);
                      }}
                      sx={{
                        color: '#F34213',
                        '&:hover': { color: '#BC5D2E' },
                      }}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>

          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={FTSessions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            backgroundColor: '#1f1f27',
            color: '#BBB8B2',
            '& .MuiTablePagination-selectIcon': { color: '#DE9151' },
          }}
        />
      </Paper>

      {/* Edit Modal */}
      <Dialog
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            backgroundColor: '#2E2E3A',
            color: '#BBB8B2',
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ color: '#DE9151' }}>Edit Session</DialogTitle>
        <DialogContent>
          <TextField
            label="FT Made"
            type="number"
            value={editFTMade}
            onChange={(e) => setEditFTMade(e.target.value)}
            fullWidth
            margin="dense"
            sx={{ input: { color: '#BBB8B2' }, label: { color: '#BBB8B2' } }}
          />

          <TextField
            label="FT Attempted"
            type="number"
            value={editFTAttempted}
            onChange={(e) => setEditFTAttempted(e.target.value)}
            fullWidth
            margin="dense"
            sx={{ input: { color: '#BBB8B2' }, label: { color: '#BBB8B2' } }}
          />

          <RadioGroup
            value={editSessionType}
            onChange={(e) => setEditSessionType(e.target.value)}
            row
            sx={{ mt: 2 }}
          >
            <FormControlLabel value="game" control={<Radio sx={{ color: '#DE9151' }} />} label="Game" />
            <FormControlLabel value="practice" control={<Radio sx={{ color: '#DE9151' }} />} label="Practice" />
          </RadioGroup>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleEditSubmit} sx={{ color: '#DE9151' }}>Save</Button>
          <Button onClick={() => setEditModalOpen(false)} sx={{ color: '#BBB8B2' }}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Modal */}
      <Dialog
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            backgroundColor: '#2E2E3A',
            color: '#BBB8B2',
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ color: '#F34213' }}>Delete Session</DialogTitle>
        <DialogContent>Are you sure you want to delete this session?</DialogContent>
        <DialogActions>
          <Button onClick={() => handleDelete(currentSession.id)} sx={{ color: '#F34213' }}>
            Delete
          </Button>
          <Button onClick={() => setDeleteModalOpen(false)} sx={{ color: '#BBB8B2' }}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

    </div>
  );
}
