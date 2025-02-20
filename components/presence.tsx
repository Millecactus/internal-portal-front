'use client';
import React, { useEffect, useState } from 'react';
import { WeekGrid } from './week-grid'; // Corrected import path and changed to default import
import { WeekSelector } from './week-selector'; // Corrected import path and changed to default import
import { getNextTwoWeeks, formatDate } from '../lib/date-utils';
import { getPresenceForDate, getUsersForPresence } from '../lib/presence-utils';
import { fetchAPI } from '../lib/api-request-utils'; // Import fetchAPI from api-request-utils
import type { PresenceEntry, PresenceType } from '../types/presence';

// Mock users - in a real app, this would come from your backend
const MOCK_USERS = [
  { _id: 'current-user', firstname: 'You', lastname: '' },
  { _id: 'user-1', firstname: 'Alice', lastname: 'Johnson' },
  { _id: 'user-2', firstname: 'Bob', lastname: 'Smith' },
  { _id: 'user-3', firstname: 'Carol', lastname: 'White' },
];

async function fetchPresenceData(startDate: string) {
  try {
    const response = await fetchAPI(`/presence/weekly-presence?startDate=${startDate}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching presence data:', error);
    return [];
  }
}

async function postPresenceData(presenceEntry: PresenceEntry) {
  try {
    const response = await fetchAPI('/presence/presence', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(presenceEntry),
    });
    if (!response.ok) {
      throw new Error('Failed to post presence data');
    }
  } catch (error) {
    console.error('Error posting presence data:', error);
  }
}

// Mock initial presence data - in a real app, this would come from your backend
const INITIAL_PRESENCE: PresenceEntry[] = [
  { user: { _id: 'user-1', firstname: 'Alice', lastname: 'Johnson' }, type: 'office', date: new Date(2024, 2, 18) },
  { user: { _id: 'user-2', firstname: 'Bob', lastname: 'Smith' }, type: 'remote', date: new Date(2024, 2, 18) },
  { user: { _id: 'user-3', firstname: 'Carol', lastname: 'White' }, type: 'client', date: new Date(2024, 2, 19) },
];

function Presence() { // Renamed function to match export
  const [presenceEntries, setPresenceEntries] = useState<PresenceEntry[]>(INITIAL_PRESENCE);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date());


  const weeks = React.useMemo(() => getNextTwoWeeks(), []); // Utilisez useMemo pour éviter le recalcul
  const loadPresenceData = React.useCallback(async () => {
      const startDate = formatDate(weeks[selectedWeekIndex][0]);
      const data = await fetchPresenceData(startDate);
      console.log(data);
      setPresenceEntries(data.length ? data : INITIAL_PRESENCE);
  }, [selectedWeekIndex, weeks]);
  
  useEffect(() => {
    setSelectedDate(new Date());
  }, []);

  useEffect(() => {
      loadPresenceData();
  }, [loadPresenceData]);

  const handlePresenceChange = async (type: PresenceType, day: Date) => {
    const accessToken = sessionStorage.getItem('accessToken') || document.cookie.split('; ').find(row => row.startsWith('accessToken='))?.split('=')[1] || null;
    const userId = accessToken ? parseJwt(accessToken)._id : '';

    const filtered = presenceEntries.filter(entry =>
      !(new Date(entry.date).toDateString() === day.toDateString() &&
        entry.user._id === userId)
    );
    const newEntry = {
      date: day,
      type,
      user: { _id: userId, firstname: '', lastname: '' }
    };
    setPresenceEntries([...filtered, newEntry]);
    await postPresenceData(newEntry);
    loadPresenceData(); // Ajouté pour rafraîchir la vue à la fin
  };

  function parseJwt(token: string) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error parsing JWT:', error);
      return {};
    }
  }

  const getCurrentUserPresence = (date: Date) => {
    return getPresenceForDate(presenceEntries, date, '64749777ade91471d281f1de');
  };

  const getUserCountForType = (date: Date, type: PresenceType) => {
    return getUsersForPresence(presenceEntries, date, type).length;
  };

  const getUserNamesForType = (date: Date, type: PresenceType) => {
    return getUsersForPresence(presenceEntries, date, type).map((user: string | { firstname: string, lastname: string }) => {
      if (typeof user === 'string') {
        const foundUser = MOCK_USERS.find(u => u._id === user);
        return foundUser ? `${foundUser.firstname} ${foundUser.lastname}` : 'Unknown User';
      }
      return `${user.firstname.charAt(0).toUpperCase() + user.firstname.slice(1).toLowerCase()} ${user.lastname.charAt(0).toUpperCase() + user.lastname.slice(1).toLowerCase()}`;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="space-y-8">
        <div className="bg-white rounded-xl shadow-lg p-8 w-full">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Planning de présence
          </h1>

          <div className="space-y-6">
            <WeekSelector
              weeks={weeks}
              selectedWeekIndex={selectedWeekIndex}
              onWeekChange={setSelectedWeekIndex}
            />

            <WeekGrid
              days={weeks[selectedWeekIndex]}
              selectedDate={selectedDate}
              onDateSelect={() => { }}
              onPresenceChange={handlePresenceChange}
              getPresenceType={getCurrentUserPresence}
              getUserCount={getUserCountForType}
              getUserNames={getUserNamesForType}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Presence;