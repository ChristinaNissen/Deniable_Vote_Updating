import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import ConsentForm from './Components/Study-Info/ConsentForm';
import ConsentForm2 from './Components/Study-Info/ConsenForm2';
import StudyInfo1 from './Components/Study-Info/StudyInfo1';
import Welcome from './Components/Welcome';
import Login from './Components/Login';
import Voting from './Components/Voting';
import Confirmation from './Components/Confirmation';
import StudyInfo2 from './Components/Study-Info/StudyInfo2';
import StudyInfo3 from './Components/Study-Info/StudyInfo3';
import StudyInfo4 from './Components/Study-Info/StudyInfo4';
import ProlificIDEntry from './Components/Study-Info/ProlificIDEntry';
import Navbar from './Components/Navbar';
import './App.css';
import VoteContext from "./Contexts/VoteContext";
import NoPrivateMode from './Components/NoPrivateMode';
import Help from './Components/Help';
import Parse from "parse";


//const PARSE_APPLICATION_ID = "aFtAdHBZI5s04YUs47bPYdDTlnVrRhSI9Dpl9CJ5";
//const PARSE_HOST_URL = "https://parseapi.back4app.com/";
//const PARSE_JAVASCRIPT_KEY = "AXphTNbNhIt6mb9NK5xa2I5SKZ0UwxyBl3aAAH1u";

Parse.initialize(
  "OiOghKxiBPUSe78cR4Fko1IubDCyfYEvruFTVZ00", // Application ID
  "vj4FwEaFfqtmE3akNgPKz0AcdIWnRWt9LR045E4d"  // JavaScript Key
);
Parse.serverURL = "https://parseapi.back4app.com/";
//Parse.serverURL = PARSE_HOST_URL;

function App() {
  const [, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const hideNavbarOn = ["/", "/studyinfo1", "/studyinfo2", "/studyinfo3", "/studyinfo4", "/studyinfopasswordforgotten", "/prolificid", "/consent", "/consent2"];
  const showUserIconOn = ["/voting", "/confirmation"];
  const [userSelectedYes, setUserSelectedYes] = useState(false);
  const [hasReachedStudyInfo2, setHasReachedStudyInfo2] = useState(false); // Track if user reached studyinfo2

  // Initialize selectedImage from sessionStorage if it exists
  const [selectedImage, setSelectedImage] = useState(() => {
    const saved = sessionStorage.getItem('selectedImage');
    return saved || null;
  });
  
  const [selectedImageName, setSelectedImageName] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  // Save selectedImage to sessionStorage whenever it changes
  useEffect(() => {
    if (selectedImage) {
      sessionStorage.setItem('selectedImage', selectedImage);
    }
  }, [selectedImage]);

  // Track when user reaches studyinfo2
  useEffect(() => {
    if (location.pathname === '/studyinfo2') {
      setHasReachedStudyInfo2(true);
    }
  }, [location.pathname]);

  return (
    <>
      {!hideNavbarOn.includes(location.pathname) && (
        <Navbar showUserIcon={showUserIconOn.includes(location.pathname)} />
      )}

      <VoteContext.Provider value={{ userSelectedYes, setUserSelectedYes, selectedImage, setSelectedImage, selectedImageName, setSelectedImageName, selectedImageIndex, setSelectedImageIndex }}>
        <Routes>
          <Route path="/" element={<ConsentForm />} />
          <Route path="/consent" element={<ConsentForm2 />} />
          <Route path="/prolificid" element={<ProlificIDEntry />} />
          <Route path="/studyinfo1" element={<StudyInfo1 />} />
          <Route path="/studyinfo2" element={<StudyInfo2 />} />
          <Route path="/studyinfo3" element={<StudyInfo3 />} />
          <Route path="/studyinfo4" element={<StudyInfo4 />} />
          <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
          <Route path="/voting" element={<Voting />} />
           <Route path="/confirmation" element={
            hasReachedStudyInfo2 ? <Navigate to="/studyinfo2" replace /> : <Confirmation setIsLoggedIn={setIsLoggedIn} />
          } />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/private-mode" element={<NoPrivateMode/>} />
          <Route path="/help" element={<Help />} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Routes>
      </VoteContext.Provider>
    </>
  );
}

export default App;
