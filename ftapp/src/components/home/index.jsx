import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/authContext';
import { collection, getDocs, doc, setDoc, query, where } from 'firebase/firestore';
import { db } from "../firebase/firebase";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Typography
} from '@mui/material';

const Home = () => {
  const { currentUser } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [position, setPosition] = useState('');
  const [goal, setGoal] = useState(0);
  const [ftPercentage, setFTPercentage] = useState(0);
  const [difference, setDifference] = useState(0);

  useEffect(() => {
    getUserInfo();
  }, []);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormVisible(false);
    await setDoc(doc(db, 'users', currentUser.uid), {
      firstName,
      lastName,
      email,
      uid: currentUser.uid,
      ftGoalPercentage: goal,
      position,
    });
  };

  const getUserInfo = async () => {
    const specificUID = currentUser.uid;
    const q = query(collection(db, 'users'), where('uid', '==', specificUID));

    const querySnapshot = await getDocs(q);
    const userData = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    setFullName(`${userData[0].firstName} ${userData[0].lastName}`);

    if (userData[0].position !== 'None') {
      setGoal(userData[0].ftGoalPercentage);
      setPosition(userData[0].position);
      setFormVisible(false);
    } else {
      setFirstName(userData[0].firstName);
      setLastName(userData[0].lastName);
      setEmail(userData[0].email);
      setFormVisible(true);
    }

    setFTPercentage(userData[0].ftPercentage);
    setDifference(userData[0].ftGoalPercentage - userData[0].ftPercentage);
  };

  return (
    <div
      className="min-h-screen flex justify-center items-center p-6"
      style={{ backgroundColor: "#2E2E3A" }}
    >
      <div
        className="rounded-xl p-8 max-w-lg w-full"
        style={{
          backgroundColor: "rgba(46,46,58,0.9)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        {fullName && goal && position ? (
          <div className="text-center">
            <Typography
              variant="h4"
              sx={{ color: "#DE9151", fontWeight: "bold", mb: 2 }}
            >
              Welcome, {fullName}
            </Typography>

            <div className="mt-4 space-y-4">
              <Typography sx={{ color: "#BBB8B2" }} variant="h6">
                Position: {position}
              </Typography>

              <Typography sx={{ color: "#BBB8B2" }} variant="h6">
                FT Percentage: {ftPercentage}%
              </Typography>

              <Typography sx={{ color: "#BBB8B2" }} variant="h6">
                {difference < 0 ? (
                  <>
                    You are shooting{" "}
                    <span style={{ color: "#F34213" }}>
                      {Math.abs(difference).toFixed(2)}%
                    </span>{" "}
                    under your goal. Keep grinding!
                  </>
                ) : (
                  <>
                    You are shooting{" "}
                    <span style={{ color: "#4CAF50" }}>
                      {difference.toFixed(2)}%
                    </span>{" "}
                    above your goal! Congratulations!
                  </>
                )}
              </Typography>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <Typography sx={{ color: "#DE9151" }} variant="h6">
              No Data Yet
            </Typography>
            <Typography sx={{ color: "#BBB8B2", mt: 1 }} variant="body2">
              Please update your profile to see your personalized dashboard.
            </Typography>
          </div>
        )}
      </div>

      {/* Modal */}
      {formVisible && (
        <Dialog
          open={formVisible}
          onClose={() => setFormVisible(false)}
          fullWidth
          PaperProps={{
            sx: {
              backgroundColor: "#2E2E3A",
              color: "#BBB8B2",
              borderRadius: 3,
              p: 2,
            },
          }}
        >
          <DialogTitle sx={{ color: "#DE9151", fontWeight: "bold" }}>
            Add Your Info
          </DialogTitle>

          <DialogContent>
            {/* Position Select */}
            <FormControl fullWidth margin="normal">
              <InputLabel sx={{ color: "#BBB8B2" }}>Position</InputLabel>
              <Select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                label="Position"
                sx={{
                  color: "#BBB8B2",
                  ".MuiOutlinedInput-notchedOutline": { borderColor: "#555" },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#DE9151",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#DE9151",
                  },
                }}
              >
                <MenuItem value="Point guard">Point guard</MenuItem>
                <MenuItem value="Shooting guard">Shooting guard</MenuItem>
                <MenuItem value="Small forward">Small forward</MenuItem>
                <MenuItem value="Power forward">Power forward</MenuItem>
                <MenuItem value="Center">Center</MenuItem>
              </Select>
            </FormControl>

            {/* Slider */}
            <Typography sx={{ mt: 3, color: "#DE9151" }}>
              Goal Free Throw Percentage:
            </Typography>

            <Slider
              value={goal}
              onChange={(e, newValue) => setGoal(newValue)}
              min={0}
              max={100}
              step={1}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => `${value}%`}
              sx={{
                color: "#DE9151",
                "& .MuiSlider-thumb": { backgroundColor: "#DE9151" },
                "& .MuiSlider-track": { backgroundColor: "#DE9151" },
                "& .MuiSlider-rail": { backgroundColor: "#555" },
              }}
            />
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => setFormVisible(false)}
              sx={{
                color: "#BBB8B2",
                "&:hover": { color: "#BC5D2E" },
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleFormSubmit}
              sx={{
                backgroundColor: "#DE9151",
                color: "#2E2E3A",
                fontWeight: "bold",
                "&:hover": { backgroundColor: "#BC5D2E", color: "white" },
              }}
            >
              Submit
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
};

export default Home;
