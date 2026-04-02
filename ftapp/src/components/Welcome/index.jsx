
import React, { useEffect, useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Pagination, Dialog, DialogTitle, DialogContent, DialogActions, Button, Avatar
} from '@mui/material';
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);



export default function Welcome() {
  const [players, setPlayers] = useState([]);
  const [regularSeasonData, setRegularSeasonData] = useState({});
  const [postSeasonData, setPostSeasonData] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [playersPerPage] = useState(6);
  const [showModal, setShowModal] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [seasonType, setSeasonType] = useState("regular");
    const [metric, setMetric] = useState("PTS");


  // Load JSON files
  useEffect(() => {
    fetch('/playersFreeThrowStats.json')
      .then(res => res.json())
      .then(data => setPlayers(data));

    fetch('/regular_season2.json')
      .then(res => res.json())
      .then(data => setRegularSeasonData(data));

    fetch('/post_season2.json')
      .then(res => res.json())
      .then(data => {
        setPostSeasonData(data);
      });
  }, []);

  // resets pagination when searching for player
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  

  // Filter by search
  const filteredPlayers = players.filter((player) => {
    const fullName = player.Player?.toLowerCase() || "";
    const term = searchTerm.toLowerCase();
  
    return fullName.includes(term);
  });
  

  // Pagination
  const indexOfLastPlayer = currentPage * playersPerPage;
  const indexOfFirstPlayer = indexOfLastPlayer - playersPerPage;
  const currentPlayers = filteredPlayers.slice(indexOfFirstPlayer, indexOfLastPlayer);
  const totalPages = Math.ceil(filteredPlayers.length / playersPerPage);

  // Modal handlers
  const handleOpenModal = (player) => {
    setSelectedPlayer(player);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPlayer(null);
  };

  const getImageUrl = (id) =>
    `https://ak-static.cms.nba.com/wp-content/uploads/headshots/nba/latest/260x190/${id}.png`;

  const getAggregatedMetrics = (seasons) => {
    if (!seasons || seasons.length === 0) return null;
  
    let totalPTS = 0, totalAST = 0, totalREB = 0;
    let totalGP = 0;
    let totalFTM = 0, totalFTA = 0;
  
    // Percentages averaged per season, not per game
    let totalFGPct = 0, total3PPct = 0;
  
    seasons.forEach(s => {
      totalPTS += s.PTS;
      totalAST += s.AST;
      totalREB += s.REB;
      totalGP += s.GP;
  
      // FT calculation
      totalFTM += s.FTM;
      totalFTA += s.FTA;
  
      // FG% and 3P% are season percentages averaged equally
      totalFGPct += s.FG_PCT;
      total3PPct += s.FG3_PCT;
    });
  
    const numSeasons = seasons.length;
  
    return {
      ppg: (totalPTS / totalGP).toFixed(1),
      apg: (totalAST / totalGP).toFixed(1),
      rpg: (totalREB / totalGP).toFixed(1),
      fgPct: ((totalFGPct / numSeasons) * 100).toFixed(1) + "%",
      threePct: ((total3PPct / numSeasons) * 100).toFixed(1) + "%",
      ftPct: totalFTA > 0 ? ((totalFTM / totalFTA) * 100).toFixed(1) + "%" : "N/A"
    };
  };
  

  const getPerGameValue = (season, metric) => {
    if (!season || !season.GP) return null;
  
    switch (metric) {
      case "PTS":
        return (season.PTS / season.GP).toFixed(1);
      case "AST":
        return (season.AST / season.GP).toFixed(1);
      case "REB":
        return (season.REB / season.GP).toFixed(1);
      default:
        return null;
    }
  };
  
  

    const seasonArray =
    seasonType === "regular"
        ? regularSeasonData[selectedPlayer?.Id] || []
        : postSeasonData[selectedPlayer?.Id] || [];
      
    const aggregated = getAggregatedMetrics(seasonArray);


    const chartSeasons = seasonArray.map((s) => s.SEASON_ID);

    const chartValues = seasonArray.map((s) => {
    switch (metric) {
        case "PTS": return s.PTS;
        case "AST": return s.AST;
        case "REB": return s.REB;
        case "FG%": return (s.FG_PCT * 100).toFixed(1);
        case "3P%": return (s.FG3_PCT * 100).toFixed(1);
        case "FT%": return (s.FT_PCT * 100).toFixed(1);
        default: return 0;
    }
    });

  
  

    return (
      <div
        className="min-h-screen p-4 sm:p-6 pt-20"
        style={{ backgroundColor: "#2E2E3A" }}
      >
        {/* Title */}
        <h1
          className="text-xl sm:text-3xl font-bold mb-2 text-center"
          style={{ color: "#DE9151" }}
        >
          Compare Your Shooting With The NBA Greats
        </h1>
    
        <p
          className="text-center text-sm sm:text-base mb-6"
          style={{ color: "#BBB8B2" }}
        >
          Tap on any NBA player to explore their trends and career stats.
        </p>
    
        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search players..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="p-4 rounded-lg w-full mt-6 mb-6 transition duration-300"
          style={{
            backgroundColor: "#1f1f27",
            border: "1px solid #555",
            color: "#BBB8B2",
          }}
        />
    
        {/* Table */}
        <TableContainer
          component={Paper}
          sx={{
            overflowX: "auto",
            backgroundColor: "rgba(46,46,58,0.9)",
            backdropFilter: "blur(8px)",
            borderRadius: 3,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#1f1f27" }}>
                {["Player", "FT", "FTA", "Percentage"].map((header) => (
                  <TableCell
                    key={header}
                    sx={{
                      color: "#DE9151",
                      fontWeight: "bold",
                      fontSize: "1rem",
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
    
            <TableBody>
              {currentPlayers.map((player) => (
                <TableRow
                  key={player.Id}
                  hover
                  onClick={() => handleOpenModal(player)}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: "#2E2E3A",
                    "&:hover": { backgroundColor: "#3a3a48" },
                  }}
                >
                  <TableCell sx={{ color: "#BBB8B2" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Avatar
                        src={getImageUrl(player.Id)}
                        alt={player.Player}
                        sx={{ width: 40, height: 40 }}
                      />
                      {player.Player}
                    </div>
                  </TableCell>
    
                  <TableCell align="right" sx={{ color: "#BBB8B2" }}>
                    {player.FT}
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#BBB8B2" }}>
                    {player.FTA}
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#BBB8B2" }}>
                    {(player.Percentage * 100).toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
    
        {/* Pagination */}
        <div className="flex justify-center mt-8">
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(event, page) => setCurrentPage(page)}
            size="large"
            sx={{
              "& .MuiPaginationItem-root": { color: "#BBB8B2" },
              "& .Mui-selected": {
                backgroundColor: "#DE9151 !important",
                color: "#2E2E3A",
              },
            }}
          />
        </div>
    
        {/* Modal */}
        <Dialog
          open={showModal}
          onClose={handleCloseModal}
          fullWidth
          maxWidth="md"
          PaperProps={{
            sx: {
              backgroundColor: "#2E2E3A",
              color: "#BBB8B2",
              borderRadius: 3,
              p: 2,
            },
          }}
        >
          {selectedPlayer && (
            <>
              <DialogTitle sx={{ color: "#DE9151" }}>
                {selectedPlayer.Player}
              </DialogTitle>
    
              <DialogContent>
                <div className="flex gap-6 items-start mb-6">
                  {/* Player Photo */}
                  <img
                    src={getImageUrl(selectedPlayer.Id)}
                    alt={selectedPlayer.Player}
                    style={{ borderRadius: "8px", width: "150px" }}
                  />
    
                  {/* Aggregated Stats */}
                  {aggregated && (
                    <div
                      className="p-4 rounded-lg shadow w-full max-w-sm"
                      style={{ backgroundColor: "#1f1f27" }}
                    >
                      <h3
                        className="font-semibold text-lg mb-3"
                        style={{ color: "#DE9151" }}
                      >
                        {seasonType === "regular"
                          ? "Regular Season Averages"
                          : "Postseason Averages"}
                      </h3>
    
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-2">
                          <p><strong>PPG:</strong> {aggregated.ppg}</p>
                          <p><strong>APG:</strong> {aggregated.apg}</p>
                          <p><strong>RPG:</strong> {aggregated.rpg}</p>
                        </div>
    
                        <div className="flex flex-col gap-2">
                          <p><strong>FG%:</strong> {aggregated.fgPct}</p>
                          <p><strong>3P%:</strong> {aggregated.threePct}</p>
                          <p><strong>FT%:</strong> {aggregated.ftPct}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
    
                {/* Season Toggle */}
                <div className="flex gap-4 mb-4">
                  <Button
                    variant={seasonType === "regular" ? "contained" : "outlined"}
                    onClick={() => setSeasonType("regular")}
                    sx={{
                      backgroundColor:
                        seasonType === "regular" ? "#DE9151" : "transparent",
                      color: seasonType === "regular" ? "#2E2E3A" : "#BBB8B2",
                      borderColor: "#DE9151",
                      "&:hover": {
                        backgroundColor: "#BC5D2E",
                        color: "white",
                      },
                    }}
                  >
                    Regular Season
                  </Button>
    
                  <Button
                    variant={seasonType === "post" ? "contained" : "outlined"}
                    onClick={() => setSeasonType("post")}
                    sx={{
                      backgroundColor:
                        seasonType === "post" ? "#DE9151" : "transparent",
                      color: seasonType === "post" ? "#2E2E3A" : "#BBB8B2",
                      borderColor: "#DE9151",
                      "&:hover": {
                        backgroundColor: "#BC5D2E",
                        color: "white",
                      },
                    }}
                  >
                    Postseason
                  </Button>
                </div>
    
                {/* Metric Toggle */}
                <div className="flex gap-3 mb-6 overflow-x-auto">
                  {["PTS", "AST", "REB", "FG%", "3P%", "FT%"].map((m) => (
                    <Button
                      key={m}
                      variant={metric === m ? "contained" : "outlined"}
                      onClick={() => setMetric(m)}
                      sx={{
                        backgroundColor: metric === m ? "#DE9151" : "transparent",
                        color: metric === m ? "#2E2E3A" : "#BBB8B2",
                        borderColor: "#DE9151",
                        "&:hover": {
                          backgroundColor: "#BC5D2E",
                          color: "white",
                        },
                      }}
                    >
                      {m}
                    </Button>
                  ))}
                </div>
    
                {/* Chart */}
                <Line
                  data={{
                    labels: chartSeasons,
                    datasets: [
                      {
                        label: `${selectedPlayer.Player} ${metric}`,
                        data: chartValues,
                        borderWidth: 3,
                        tension: 0.3,
                        borderColor: "#DE9151",
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { labels: { color: "#BBB8B2" } },
                      tooltip: { enabled: true },
                    },
                    scales: {
                      x: { ticks: { color: "#BBB8B2" } },
                      y: { ticks: { color: "#BBB8B2" } },
                    },
                  }}
                />
              </DialogContent>
    
              <DialogActions>
                <Button
                  onClick={handleCloseModal}
                  sx={{ color: "#DE9151" }}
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
