import Parse from "parse";


export async function addVoter(ID, password, regular, taskAnswer = "") {
  if (!ID || !password) {
    throw new Error("ID and password are required");
  }
  await Parse.User.logOut();
  let user = new Parse.User();
  user.set("username", ID);
  user.set("password", password);
  user.set("regular", "");
  user.set("regularPasswordAttempts", []);
  user.set("studyUserID", "");
   user.set("studyUserIDAttempts", []);
  user.set("Candidate", "");
  user.set("TaskAnswer", taskAnswer);
  user.set("HowToVoteVideoClickCount", 0);
  user.set("CoercionVideoClickCount", 0);
  user.set("savedCredentials", "No");
  user.set("downloadVotingInstructions", "No");
  try {
    await user.signUp();
  } catch (err) {
    console.error("addVoter error:", err, err.name, err.message, err.code);
    if (err.xhr) console.error("err.xhr:", err.xhr);
    if (err.rawResponse) console.error("rawResponse:", err.rawResponse);
    throw err;
  }
}

export async function markCredentialsSaved() {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  try {
    user.set("savedCredentials", "Yes");
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting savedCredentials to Yes:", error);
    throw error;
  }
}

export async function markVotingInstructionsAsDownloaded() {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  try {
    user.set("downloadVotingInstructions", "Yes");
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting downloadVotingInstructions to Yes:", error);
    throw error;
  }
}

export async function markContactedSupport() {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  try {
    user.set("ContactedSupport", "yes");
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting ContactedSupport to yes:", error);
    throw error;
  }
}

export async function incrementVideoInteractionCounter(videoKey) {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  if (videoKey !== "howToVote" && videoKey !== "coercion") {
    throw new Error(`Invalid videoKey: ${videoKey}`);
  }

  const targetField = videoKey === "howToVote" ? "HowToVoteVideoClickCount" : "CoercionVideoClickCount";

  try {
    const currentCount = Number(user.get(targetField) || 0);
    user.set(targetField, currentCount + 1);
    await user.save();
    return Number(user.get(targetField) || 0);
  } catch (error) {
    console.error(`Error incrementing ${targetField}:`, error);
    throw error;
  }
}



export async function loginVoter(ID, password) {
  try {
    await Parse.User.logOut();
    const user = await Parse.User.logIn(ID, password);
    console.log("Login successful:", user);
    return user;
  } catch (err) {
    console.error("loginVoter error:", err, err.name, err.message, err.code);
    if (err.xhr) console.error("err.xhr:", err.xhr);
    if (err.rawResponse) console.error("rawResponse:", err.rawResponse);
    throw err;
  }
}



export async function logoutVoter(){
  try {
    await Parse.User.logOut();
    // Clear all session storage and local storage
    sessionStorage.clear();
    localStorage.clear();
    console.log("Logout successful - all sessions cleared");
  } catch (err) {
    console.error("Logout error:", err);
    throw err;
  }
}

export default function getCurrentUser() {
  let currentUser = Parse.User.current();
  return currentUser;
}

function getEuropeanDateString() {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Copenhagen",
  }).format(new Date());
}

function getEuropeanTimeString() {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Europe/Copenhagen",
  }).format(new Date());
}


export async function saveVote(vote1) {
  const Voter = getCurrentUser();
  const timestamp = new Date().toLocaleString('en-US', { timeZone: 'Europe/Copenhagen' });
  const voteWithTimestamp = `${vote1}_${timestamp}`;
  Voter.set("Candidate", voteWithTimestamp);
  try {
    await Voter.save();
  } catch (error) {
    console.log("Error saving vote: " + error);
  }
}

export async function getTrackingID() {
  const Voter = getCurrentUser();
  try {
    const trackingID = Voter.get("TrackingID");
    return trackingID;
  } catch (error) {
    console.log("Error retrieving tracking ID: " + error);
    return null;
  }
}

export async function getUserID() {
  const Voter = getCurrentUser();
  try {
    const userID = Voter.get("username");
    return userID;
  } catch (error) {
    console.log("Error retrieving user ID: " + error);
    return null;
  }
}

export async function getRegular() {
  const user = getCurrentUser();
  if (!user) {
    console.log("No logged-in user found");
    return null;
  }

  try {
    await user.fetch();
    const regularValue = user.get("regular");
    console.log("getRegular() value from database:", regularValue);
    return regularValue;
  } catch (error) {
    console.log("Error retrieving regular password value: " + error);
    return null;
  }
}

export async function saveRegularCheckFromInput(enteredRegular) {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  const regularValue = await getRegular();
  const regularMatches = enteredRegular === regularValue;

  user.set("regularCheck", regularMatches);
  await user.save();
  console.log("saveRegularCheckFromInput result:", { regularMatches, enteredRegular, regularValue });

  return regularMatches;
}

function normalizeCredentialInput(value, labelPrefixPattern) {
  return String(value || "")
    .replace(/\r?\n/g, "")
    .replace(labelPrefixPattern, "")
    .trim();
}

export async function validateVotingCredentials(enteredStudyUserID, enteredRegular) {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  await user.fetch();

  const storedStudyUserID = normalizeCredentialInput(user.get("studyUserID"), /^user\s*id\s*:\s*/i);
  const storedRegular = normalizeCredentialInput(user.get("regular"), /^password\s*:\s*/i);

  if (!storedStudyUserID || !storedRegular) {
    throw new Error("Stored study credentials are missing for this user. Please restart from Study Info 1.");
  }

  const normalizedStudyUserID = normalizeCredentialInput(enteredStudyUserID, /^user\s*id\s*:\s*/i);
  const normalizedRegular = normalizeCredentialInput(enteredRegular, /^password\s*:\s*/i);

  const studyUserIDMatches = normalizedStudyUserID === storedStudyUserID;
  const regularMatches = normalizedRegular === storedRegular;

  user.set("studyUserIDCheck", studyUserIDMatches);
  user.set("regularCheck", regularMatches);
  await user.save();

  return {
    studyUserIDMatches,
    regularMatches,
  };
}



// Increment Help_Visit_Counter for the current user
export async function incrementHelpVisitCounter() {
  const user = Parse.User.current();
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  try {
    let currentCount = user.get("Help_Visit_Counter") || 0;
    user.set("Help_Visit_Counter", currentCount + 1);
    await user.save();
    return user.get("Help_Visit_Counter");
  } catch (error) {
    console.error("Error incrementing user's Help_Visit_Counter:", error);
    throw error;
  }
}


export async function setStartTimeFirstPhase() {
  const user = Parse.User.current();
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  try {
    user.set("StartTimeFirstPhase", getEuropeanDateString());
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting StartTimeFirstPhase:", error);
    throw error;
  }
}

export async function setStartTimeSecondPhase() {
  const user = Parse.User.current();
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  try {
    user.set("StartTimeSecondPhase", getEuropeanDateString());
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting StartTimeSecondPhase:", error);
    throw error;
  }
}



// Set Session_End to current date for the current user
export async function setSessionEnd() {
  const user = Parse.User.current();
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  try {
    user.set("Session_End", new Date().toLocaleString('en-US', { timeZone: 'Europe/Copenhagen' }));
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting Session_End:", error);
    throw error;
  }
}

// Set EndTimeFirstPhase to current date for the current user
export async function setEndTimeFirstPhase() {
  const user = Parse.User.current();
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  try {
    user.set("EndTimeFirstPhase", getEuropeanDateString());
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting EndTimeFirstPhase:", error);
    throw error;
  }
}

// Set EndTimeSecondPhase to current date for the current user
export async function setEndTimeSecondPhase() {
  const user = Parse.User.current();
  if (!user) {
    throw new Error("No user is currently logged in");
  }
  try {
    user.set("EndTimeSecondPhase", getEuropeanDateString());
    await user.save();
    return true;
  } catch (error) {
    console.error("Error setting EndTimeSecondPhase:", error);
    throw error;
  }
}




export async function saveFailedCredentialAttempt(enteredStudyUserID, enteredRegular) {
  try {
    const user = getCurrentUser();
    if (!user) {
      console.log("No logged-in user found");
      return;
    }

    const normalizedStudyUserID = normalizeCredentialInput(enteredStudyUserID, /^user\s*id\s*:\s*/i);
    const normalizedRegular = normalizeCredentialInput(enteredRegular, /^password\s*:\s*/i);
  const combinedAttempt = `${normalizedStudyUserID},${normalizedRegular},at ${getEuropeanDateString()} ${getEuropeanTimeString()}`;

    const existingAttempts = user.get("regularPasswordAttempts") || [];
    existingAttempts.push(combinedAttempt);
    user.set("regularPasswordAttempts", existingAttempts);

    await user.save();
    console.log("Saved failed credential attempt:", combinedAttempt);
  } catch (error) {
    console.error("Error saving failed credential attempt:", error);
  }
}

export async function saveFailedCredentialAttempt2(enteredStudyUserID, enteredRegular) {
  try {
    const user = getCurrentUser();
    if (!user) {
      console.log("No logged-in user found");
      return;
    }

    const normalizedStudyUserID = normalizeCredentialInput(enteredStudyUserID, /^user\s*id\s*:\s*/i);
    const normalizedRegular = normalizeCredentialInput(enteredRegular, /^password\s*:\s*/i);
  const combinedAttempt = `${normalizedStudyUserID},${normalizedRegular},at ${getEuropeanDateString()} ${getEuropeanTimeString()}`;

    const existingAttempts = user.get("regularPasswordAttempts2") || [];
    existingAttempts.push(combinedAttempt);
    user.set("regularPasswordAttempts2", existingAttempts);

    await user.save();
    console.log("Saved failed credential attempt:", combinedAttempt);
  } catch (error) {
    console.error("Error saving failed credential attempt:", error);
  }
}






export async function syncVideoInteractionCounters(pendingCounts = {}) {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("No user is currently logged in");
  }

  const howToVoteIncrement = Math.max(0, Number(pendingCounts.howToVote) || 0);
  const coercionIncrement = Math.max(0, Number(pendingCounts.coercion) || 0);

  if (howToVoteIncrement === 0 && coercionIncrement === 0) {
    return {
      howToVote: Number(user.get("HowToVoteVideoClickCount") || 0),
      coercion: Number(user.get("CoercionVideoClickCount") || 0),
    };
  }

  try {
    await user.fetch();

    const currentHowToVote = Number(user.get("HowToVoteVideoClickCount") || 0);
    const currentCoercion = Number(user.get("CoercionVideoClickCount") || 0);

    user.set("HowToVoteVideoClickCount", currentHowToVote + howToVoteIncrement);
    user.set("CoercionVideoClickCount", currentCoercion + coercionIncrement);

    await user.save();

    return {
      howToVote: Number(user.get("HowToVoteVideoClickCount") || 0),
      coercion: Number(user.get("CoercionVideoClickCount") || 0),
    };
  } catch (error) {
    console.error("Error syncing video interaction counters:", error);
    throw error;
  }
}

