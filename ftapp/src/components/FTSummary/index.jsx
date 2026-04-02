import React, { useEffect, useState } from 'react';
import { collection, setDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from "../firebase/firebase";
import { useAuth } from '../contexts/authContext';
import FTChart from '../FTChart';
import { Typography, Tabs, Tab, Box } from '@mui/material';

export default function FTSummary() {
    const [FTSessions, setFTSessions] = useState([]);
    const { currentUser } = useAuth();
    const [freeThrowPercentage, setFreeThrowPercentage] = useState(0);
    const [totalFTMade, setTotalFTMade] = useState(0);
    const [totalFTAttempted, setTotalFTAttempted] = useState(0);
    const [bestMade, setBestMade] = useState(0);
    const [bestAttempted, setBestAttempted] = useState(0);
    const [bestPercentage, setBestPercentage] = useState(0);
    const [worstMade, setWorstMade] = useState(0);
    const [worstAttempted, setWorstAttempted] = useState(0);
    const [worstPercentage, setWorstPercentage] = useState(0);
    const [activeTab, setActiveTab] = useState(0);
    const [last5Sessions, setLast5Sessions] = useState([]);
    const [totalNumberOfSessions, setTotalNumberOfSessions] = useState(0);
    const [showMoreDetailsButton, setShowMoreDetailsButton] = useState(true);

    const calculateShootingPercentage = (made, attempted) => (made / attempted) * 100;

    const getBestWorstSessions = (sessions) => {
        let bestMade = -1;
        let bestAttempted = -1;
        let bestPercentage = -1;
        let worstMade = 101;
        let worstAttempted = 101;
        let worstPercentage = 101;

        sessions.forEach(session => {
            const percentage = calculateShootingPercentage(session.ftMade, session.ftAttempted);
            if (percentage > bestPercentage) {
                bestPercentage = percentage;
                bestMade = session.ftMade;
                bestAttempted = session.ftAttempted;
            }
            if (percentage < worstPercentage) {
                worstPercentage = percentage;
                worstMade = session.ftMade;
                worstAttempted = session.ftAttempted;
            }
        });

        setBestMade(Math.round(bestMade));
        setBestAttempted(Math.round(bestAttempted));
        setBestPercentage(Math.round(bestPercentage));
        setWorstMade(Math.round(worstMade));
        setWorstAttempted(Math.round(worstAttempted));
        setWorstPercentage(Math.round(worstPercentage));
    };

    const getFTSession = async () => {
        const specificUID = currentUser.uid;
        const q = query(
            collection(db, "ftsessions"),
            where("uid", "==", specificUID),
            orderBy("date", "desc")
        );
        
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    };
    
    const getCurrentUser = async () => {
        const specificUID = currentUser.uid;
        const q = query(collection(db, 'users'), where('uid', '==', specificUID));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    };

    const getFTPercentage = async (sessions) => {
        let totalAttempted = 0;
        let totalMade = 0;

        sessions.forEach(item => {
            totalAttempted += item['ftAttempted'];
            totalMade += item['ftMade'];
        });

        setTotalFTMade(totalMade);
        setTotalFTAttempted(totalAttempted);
        return (totalMade / totalAttempted) * 100;
    };

    const getLast5Sessions = (arr) => {
        return arr.length >= 5 ? arr.slice(-5) : arr;
    };

    const setUserShootingPercentage = async (user, percentage) => {
        await setDoc(doc(db, 'users', currentUser.uid), {
            firstName: user[0].firstName,
            lastName: user[0].lastName,
            email: user[0].email,
            uid: user[0].uid,
            ftGoalPercentage: user[0].ftGoalPercentage,
            position: user[0].position,
            ftPercentage: percentage
        });
    };

    const checkUniqueSessions = (arr) => {
        let temp1 = arr.filter(session => session.sessionType === 'practice')
        let temp2 = arr.filter(session => session.sessionType === 'game')
        if (temp1.length == arr.length || temp2.length == arr.length) {
            return false;
        }
        return true;
    }

    useEffect(() => {
        const fetchDataLoad = async () => {
            const sessions = await getFTSession();
            const user = await getCurrentUser();
            setFTSessions(sessions);
            const percentage = await getFTPercentage(sessions);
            setUserShootingPercentage(user, percentage.toFixed(2));
            setActiveTab(0);
            setShowMoreDetailsButton(checkUniqueSessions(sessions));
        };

        fetchDataLoad();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            const percentage = await getFTPercentage(FTSessions);
            setFreeThrowPercentage(Math.round(percentage));
            getBestWorstSessions(FTSessions);
            const temp = getLast5Sessions(FTSessions);
            setLast5Sessions(temp);
        };

        fetchData();
    }, [FTSessions]);

    useEffect(() => {
        const fetchNewTabData = async (activeTab) => {
            let tempSessions = []

            if (activeTab === 0) {
                tempSessions = FTSessions;
            } else {
                tempSessions = FTSessions.filter(session => session.sessionType === (activeTab === 1 ? 'practice' : 'game'));
            }
            const percentage = await getFTPercentage(tempSessions);
            setFreeThrowPercentage(Math.round(percentage));
            getBestWorstSessions(tempSessions);
            const tempLast5 = getLast5Sessions(tempSessions);
            setLast5Sessions(tempLast5);
            setTotalNumberOfSessions(tempSessions.length);
        }

        fetchNewTabData(activeTab);
    }, [activeTab]);

    return (
        <div
            className="min-h-screen flex items-center justify-center py-10 px-4"
            style={{ backgroundColor: '#2E2E3A' }}
        >
            <div
                className="w-full max-w-6xl mx-auto rounded-xl overflow-hidden"
                style={{
                    backgroundColor: 'rgba(46,46,58,0.9)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                }}
            >
                <div className="p-6 md:p-10">
                    <div className="space-y-8 w-full max-w-5xl mx-auto">

                        {FTSessions.length > 0 && freeThrowPercentage && (
                            <div className="space-y-8 text-center">

                                {/* Tabs */}
                                <Tabs
                                    value={activeTab}
                                    onChange={(e, newValue) => setActiveTab(newValue)}
                                    centered
                                    sx={{
                                        '& .MuiTab-root': { color: '#BBB8B2' },
                                        '& .Mui-selected': { color: '#DE9151' },
                                        '& .MuiTabs-indicator': { backgroundColor: '#DE9151' },
                                    }}
                                >
                                    <Tab label="All" />
                                    <Tab label="Practice" />
                                    <Tab label="Game" />
                                </Tabs>

                                {/* Totals */}
                                <div>
                                    <Typography
                                        variant="h3"
                                        sx={{
                                            color: '#DE9151',
                                            fontWeight: 'bold',
                                            mb: 3,
                                        }}
                                    >
                                        Free Throw Percentage: {freeThrowPercentage}%
                                    </Typography>

                                    <div
                                        className="flex justify-between items-center rounded-lg p-4"
                                        style={{ backgroundColor: '#1f1f27' }}
                                    >
                                        <div className="text-center flex-1">
                                            <Typography sx={{ color: '#DE9151' }} variant="h6">
                                                Made
                                            </Typography>
                                            <Typography sx={{ color: '#BBB8B2' }} variant="h4">
                                                {totalFTMade}
                                            </Typography>
                                        </div>

                                        <div className="border-l-2 mx-4" style={{ borderColor: '#555' }}></div>

                                        <div className="text-center flex-1">
                                            <Typography sx={{ color: '#DE9151' }} variant="h6">
                                                Attempted
                                            </Typography>
                                            <Typography sx={{ color: '#BBB8B2' }} variant="h4">
                                                {totalFTAttempted}
                                            </Typography>
                                        </div>
                                    </div>
                                </div>

                                {/* Chart */}
                                <div
                                    className="rounded-lg p-4 md:p-6"
                                    style={{
                                        backgroundColor: '#1f1f27',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                    }}
                                >
                                    <FTChart
                                        data={
                                            activeTab === 0
                                                ? FTSessions
                                                : FTSessions.filter(
                                                      session =>
                                                          session.sessionType ===
                                                          (activeTab === 1 ? 'practice' : 'game')
                                                  )
                                        }
                                    />
                                </div>

                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}
