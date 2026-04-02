import React, { useState } from 'react';
import { useAuth } from '../contexts/authContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase/firebase';
import { collection, addDoc } from 'firebase/firestore';

import {
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  FormControl,
  FormLabel,
  Grid,
  Box,
  Typography
} from '@mui/material';

export default function AddFTSession() {
  const [date, setDate] = useState('');
  const [ftMade, setFTMade] = useState('');
  const [ftAttempted, setFTAttempted] = useState('');
  const [sessionType, setSessionType] = useState('');
  const [error, setError] = useState('');

  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const validateInputs = (made, attempted) => {
    if (attempted < 0 || made < 0) {
      return "Values cannot be negative";
    }
    if (attempted === 0) {
      return "Attempted must be greater than 0";
    }
    if (made > attempted) {
      return "Made cannot exceed attempted";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateInputs(ftMade, ftAttempted);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const percentage = Math.round((ftMade / ftAttempted) * 100);

      await addDoc(collection(db, 'ftsessions'), {
        ftMade,
        ftAttempted,
        percentage,
        date,
        sessionType,
        uid: currentUser.uid,
      });

      navigate('/FTSummary');
    } catch (error) {
      console.log(error);
    }
  };

  const textFieldSx = {
    '& .MuiOutlinedInput-root': {
      color: '#BBB8B2',
      backgroundColor: '#1f1f27',
      '& fieldset': { borderColor: '#555' },
      '&:hover fieldset': { borderColor: '#DE9151' },
      '&.Mui-focused fieldset': { borderColor: '#DE9151' },
    },
    '& .MuiInputLabel-root': { color: '#BBB8B2' },
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#2E2E3A',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 420,
          bgcolor: 'rgba(46,46,58,0.95)',
          backdropFilter: 'blur(8px)',
          borderRadius: 3,
          p: 4,
          boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Typography
          variant="h4"
          sx={{
            textAlign: 'center',
            mb: 3,
            fontWeight: '700',
            color: '#BBB8B2',
            letterSpacing: '0.5px',
          }}
        >
          Add Free Throw Session
        </Typography>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>

            <Grid item xs={12}>
              <TextField
                label="Date"
                type="date"
                fullWidth
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                InputLabelProps={{ shrink: true }}
                sx={textFieldSx}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Free Throws Made"
                type="number"
                fullWidth
                value={ftMade}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value));
                  setFTMade(val);
                  setError(validateInputs(val, ftAttempted));
                }}
                required
                sx={textFieldSx}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Free Throws Attempted"
                type="number"
                fullWidth
                value={ftAttempted}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value));
                  setFTAttempted(val);
                  setError(validateInputs(ftMade, val));
                }}
                required
                sx={textFieldSx}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <FormLabel sx={{ color: '#BBB8B2', mb: 1 }}>Session Type</FormLabel>
                <RadioGroup
                  row
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value)}
                  sx={{ color: '#BBB8B2' }}
                >
                  <FormControlLabel
                    value="game"
                    control={<Radio sx={{ color: '#DE9151' }} />}
                    label="Game"
                  />
                  <FormControlLabel
                    value="practice"
                    control={<Radio sx={{ color: '#DE9151' }} />}
                    label="Practice"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>

            {error && (
              <Grid item xs={12}>
                <Typography sx={{ color: '#F34213', fontWeight: 'bold' }}>
                  {error}
                </Typography>
              </Grid>
            )}

            <Grid item xs={12}>
              <Button
                type="submit"
                fullWidth
                disabled={Boolean(error)}
                sx={{
                  py: 1.5,
                  backgroundColor: error ? '#555' : '#DE9151',
                  color: error ? '#999' : '#2E2E3A',
                  fontWeight: 'bold',
                  borderRadius: '10px',
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: error ? '#555' : '#BC5D2E',
                    color: 'white',
                  },
                }}
              >
                Submit
              </Button>
            </Grid>

          </Grid>
        </form>
      </Box>
    </Box>
  );
}
