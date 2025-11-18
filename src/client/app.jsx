import React, { useState, useEffect, useMemo, useRef } from 'react';
import FloorplanSelector from './components/FloorplanSelector.jsx';
import FloorplanViewer from './components/FloorplanViewer.jsx';
import SearchBar from './components/SearchBar.jsx';
import { FloorplanService } from './services/FloorplanService.js';
import './app.css';

export default function App() {
  const service = useMemo(() => new FloorplanService(), []);
  const [selectedFloorplan, setSelectedFloorplan] = useState(null);
  const [floorplans, setFloorplans] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [highlightedPosition, setHighlightedPosition] = useState(null);
  const [autoShowPopup, setAutoShowPopup] = useState(null);

  // Ref to access FloorplanViewer methods
  const floorplanViewerRef = useRef(null);

  useEffect(() => {
    loadFloorplans();
  }, []);

  // Auto-clear highlight after some time
  useEffect(() => {
    if (highlightedPosition) {
      const timeout = setTimeout(() => {
        setHighlightedPosition(null);
      }, 5000); // Clear highlight after 5 seconds

      return () => clearTimeout(timeout);
    }
  }, [highlightedPosition]);

  const loadFloorplans = async () => {
    try {
      setIsLoading(true);
      const data = await service.getFloorplans();
      setFloorplans(data);
    } catch (error) {
      console.error('Error loading floorplans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFloorplanSelect = (floorplan) => {
    setSelectedFloorplan(floorplan);
    setIsEditMode(false); // Exit edit mode when switching floorplans
    setHighlightedPosition(null); // Clear any highlights
    setAutoShowPopup(null); // Clear auto popup
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
    setHighlightedPosition(null); // Clear highlights when entering edit mode
    setAutoShowPopup(null); // Clear auto popup
  };

  const handleSearchResult = async (positionData) => {
    try {
      console.log('Search result position data:', positionData);
      
      // Switch to the floorplan where this item is located
      setSelectedFloorplan(positionData.floorplan);
      
      // Wait a moment for the floorplan to load
      setTimeout(() => {
        // Highlight the position
        const positionSysId = typeof positionData.position.sys_id === 'object' 
          ? positionData.position.sys_id.value 
          : positionData.position.sys_id;
        
        setHighlightedPosition(positionSysId);
        
        // Auto-show the popup for this position
        setAutoShowPopup(positionData.position);
        
        // Scroll the found item into view if needed
        setTimeout(() => {
          const element = document.querySelector(`[data-position-id="${positionSysId}"]`);
          if (element) {
            element.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center',
              inline: 'center'
            });
          }
        }, 500);
        
      }, 100);

    } catch (error) {
      console.error('Error handling search result:', error);
      alert('Error navigating to search result.');
    }
  };

  if (isLoading) {
    return (
      <div className="app-container">
        <div className="loading">Loading floorplans...</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Floorplan Asset Tracker</h1>
        <div className="header-controls">
          <SearchBar 
            service={service}
            onResultFound={handleSearchResult}
            isSearching={isSearching}
            setIsSearching={setIsSearching}
          />
          <FloorplanSelector 
            floorplans={floorplans}
            selectedFloorplan={selectedFloorplan}
            onFloorplanSelect={handleFloorplanSelect}
          />
          {selectedFloorplan && (
            <button 
              className={`edit-toggle-btn ${isEditMode ? 'active' : ''}`}
              onClick={toggleEditMode}
              disabled={isSearching}
            >
              {isEditMode ? 'Exit Edit Mode' : 'Edit Positions'}
            </button>
          )}
        </div>
      </header>

      {isSearching && (
        <div className="search-status">
          <div className="search-indicator">
            🔍 Searching and navigating to result...
          </div>
        </div>
      )}

      {selectedFloorplan ? (
        <FloorplanViewer 
          ref={floorplanViewerRef}
          floorplan={selectedFloorplan}
          isEditMode={isEditMode}
          service={service}
          highlightedPosition={highlightedPosition}
          autoShowPopup={autoShowPopup}
          onPopupShown={() => setAutoShowPopup(null)}
        />
      ) : (
        <div className="no-selection">
          <p>Please select a floorplan to view assets and users, or search for specific users/assets to navigate directly to their location.</p>
        </div>
      )}
    </div>
  );
}