import React, { useState } from 'react';
import './FloorplanSelector.css';

export default function FloorplanSelector({ floorplans, selectedFloorplan, onFloorplanSelect }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const selectedName = typeof selectedFloorplan?.name === 'object' 
    ? selectedFloorplan.name.display_value 
    : selectedFloorplan?.name || '';

  const filteredFloorplans = floorplans.filter(fp => {
    const name = typeof fp.name === 'object' ? fp.name.display_value : fp.name;
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleSelect = (floorplan) => {
    onFloorplanSelect(floorplan);
    setShowDropdown(false);
    setSearchTerm('');
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
    setShowDropdown(true);
  };

  return (
    <div className="floorplan-selector">
      <label htmlFor="floorplan-search">Search Floorplan:</label>
      <div className="search-container">
        <input
          id="floorplan-search"
          type="text"
          placeholder={selectedName || "Type to search floorplans..."}
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setShowDropdown(true)}
          className="search-input"
        />
        
        {showDropdown && searchTerm && (
          <div className="dropdown">
            {filteredFloorplans.length > 0 ? (
              filteredFloorplans.map(floorplan => {
                const sysId = typeof floorplan.sys_id === 'object' ? floorplan.sys_id.value : floorplan.sys_id;
                const name = typeof floorplan.name === 'object' ? floorplan.name.display_value : floorplan.name;
                const description = typeof floorplan.description === 'object' ? floorplan.description.display_value : floorplan.description;
                
                return (
                  <div
                    key={sysId}
                    className="dropdown-item"
                    onClick={() => handleSelect(floorplan)}
                  >
                    <div className="item-name">{name}</div>
                    {description && <div className="item-description">{description}</div>}
                  </div>
                );
              })
            ) : (
              <div className="dropdown-item no-results">No floorplans found</div>
            )}
          </div>
        )}
      </div>

      {selectedFloorplan && (
        <button 
          className="clear-selection"
          onClick={() => {
            onFloorplanSelect(null);
            setSearchTerm('');
            setShowDropdown(false);
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}