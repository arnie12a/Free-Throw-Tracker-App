import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useAuth } from '../contexts/authContext';
import Pagination from '@mui/material/Pagination';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import { Typography, Grid, Box } from '@mui/material';

export default function Leaderboard() {
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [players, setPlayers] = useState([]);
  const [allPlayers, setAllPlayers] = useState([]);
  const [userFTPercentage, setUserFTPercentage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [playersPerPage] = useState(6);
  const [isFiltered, setIsFiltered] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const handleFilter = () => {
    const range = 1;
    const filtered = allPlayers.filter(player =>
      Math.abs((player.Percentage * 100).toFixed(2) - userFTPercentage) <= range
    );
    setPlayers(filtered);
    setCurrentPage(1);
    setIsFiltered(true);
  };

  const handleReset = () => {
    setPlayers(allPlayers);
    setCurrentPage(1);
    setIsFiltered(false);
  };

  const filterPlayers = players.filter(user =>
    `${user.Player}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUserFreeThrowPercentage = async () => {
    const specificUID = currentUser.uid;
    const q = query(collection(db, "users"), where("uid", "==", specificUID));
    const querySnapshot = await getDocs(q);
    const userData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setUserFTPercentage(userData[0].ftPercentage);
  };

  const getImageUrl = (id) => {
    return `https://ak-static.cms.nba.com/wp-content/uploads/headshots/nba/latest/260x190/${id}.png`;
  };

  const handleOpenModal = (player) => {
    setSelectedPlayer(player);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPlayer(null);
  };

  useEffect(() => {
    getUserFreeThrowPercentage();
    fetch('/playersFreeThrowStats.json')
      .then(response => response.json())
      .then(data => {
        setPlayers(data);
        setAllPlayers(data);
      })
      .catch(error => console.error('Error fetching the JSON file:', error));
  }, []);

  const indexOfLastPlayer = currentPage * playersPerPage;
  const indexOfFirstPlayer = indexOfLastPlayer - playersPerPage;
  const currentPlayers = filterPlayers.slice(indexOfFirstPlayer, indexOfLastPlayer);

  const totalPlayers = filterPlayers.length;
  const totalPages = Math.ceil(totalPlayers / playersPerPage);

  return (
    <div
      className="min-h-screen pt-20 p-6"
      style={{ backgroundColor: '#2E2E3A' }}
    >
      {/* Filter Buttons */}
      <div className="flex gap-4 mb-6">
        <button
          className="px-4 py-2 rounded-lg font-bold transition duration-300"
          style={{
            backgroundColor: '#DE9151',
            color: '#2E2E3A',
          }}
          onClick={handleFilter}
        >
          See Your NBA Comparison
        </button>

        {isFiltered && (
          <button
            className="px-4 py-2 rounded-lg font-bold transition duration-300"
            style={{
              backgroundColor: '#BBB8B2',
              color: '#2E2E3A',
            }}
            onClick={handleReset}
          >
            Reset
          </button>
        )}
      </div>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search players..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="p-4 rounded-lg w-full transition duration-300"
        style={{
          backgroundColor: '#1f1f27',
          border: '1px solid #555',
          color: '#BBB8B2',
        }}
      />

      <p className="mt-4 mb-4 text-lg" style={{ color: '#BBB8B2' }}>
        Total players: {filterPlayers.length}
      </p>

      {/* Player Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        {currentPlayers.length > 0 ? (
          currentPlayers.map(player => (
            <div
              key={player.Player}
              className="rounded-xl overflow-hidden cursor-pointer transition duration-300"
              style={{
                backgroundColor: 'rgba(46,46,58,0.9)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
              }}
              onClick={() => handleOpenModal(player)}
            >
              <img
                src={getImageUrl(player.Id)}
                alt={player.Player}
                className="w-full h-48 object-cover"
              />

              <div
                className="p-4"
                style={{
                  background: 'linear-gradient(90deg, #DE9151, #BC5D2E)',
                }}
              >
                <h2 className="text-xl font-semibold text-white">{player.Player}</h2>
                <p className="text-white">
                  Free Throw Percentage: {(player.Percentage * 100).toFixed(2)}%
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center col-span-3" style={{ color: '#BBB8B2' }}>
            No players found
          </p>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-8">
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={(event, page) => setCurrentPage(page)}
          size="large"
          sx={{
            '& .MuiPaginationItem-root': {
              color: '#BBB8B2',
            },
            '& .Mui-selected': {
              backgroundColor: '#DE9151 !important',
              color: '#2E2E3A',
            },
          }}
        />
      </div>

      {/* Player Modal */}
      <Dialog
        open={showModal}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            backgroundColor: '#2E2E3A',
            color: '#BBB8B2',
            borderRadius: 3,
            p: 2,
          },
        }}
      >
        {selectedPlayer && (
          <>
            <DialogTitle sx={{ color: '#DE9151' }}>
              {selectedPlayer.Player}
            </DialogTitle>

            <DialogContent>
              <Typography sx={{ mb: 2 }}>
                Free Throw Percentage:{' '}
                {(selectedPlayer.Percentage * 100).toFixed(2)}%
              </Typography>

              <img
                src={getImageUrl(selectedPlayer.Id)}
                alt={selectedPlayer.Player}
                className="w-full rounded-lg"
              />
            </DialogContent>

            <DialogActions>
              <Button
                onClick={handleCloseModal}
                sx={{ color: '#DE9151' }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </div>
  );
}
