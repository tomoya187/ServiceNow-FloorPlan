import React, { useState, useEffect } from 'react';
import './SearchBar.css';

export default function SearchBar({ service, onResultFound, isSearching, setIsSearching }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (searchTerm.length >= 2) {
        await performSearch();
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300); // Debounce search

    return () => clearTimeout(searchTimeout);
  }, [searchTerm]);

  const performSearch = async () => {
    try {
      setIsLoading(true);
      const results = await service.searchUsersAndAssets(searchTerm);
      console.log('Search results:', results);
      setSearchResults(results);
      setShowResults(results.length > 0);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
      setShowResults(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResultClick = async (result) => {
    try {
      setIsSearching(true);
      setShowResults(false);
      setSearchTerm('');
      
      // Find the position and floorplan for this user/asset
      const positionData = await service.findPositionData(result);
      
      if (positionData) {
        onResultFound(positionData);
      } else {
        alert(`${result.type} "${result.name}" was not found on any floorplan.`);
      }
    } catch (error) {
      console.error('Error finding position:', error);
      alert('Error finding position for this item.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleInputFocus = () => {
    if (searchResults.length > 0) {
      setShowResults(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding results to allow clicking on them
    setTimeout(() => setShowResults(false), 200);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setShowResults(false);
  };

  return (
    <div className="search-bar-container">
      <label htmlFor="global-search">Search Users & Assets:</label>
      <div className="search-input-container">
        <input
          id="global-search"
          type="text"
          placeholder="Type name to search across all floorplans..."
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          className={`search-input ${isSearching ? 'searching' : ''}`}
          disabled={isSearching}
        />
        
        {searchTerm && (
          <button 
            className="clear-search" 
            onClick={clearSearch}
            type="button"
          >
            ×
          </button>
        )}
        
        {isLoading && <div className="search-loading">🔍</div>}
        
        {showResults && (
          <div className="search-results">
            {searchResults.map((result, index) => (
              <div
                key={`${result.type}-${result.sys_id}-${index}`}
                className="search-result-item"
                onClick={() => handleResultClick(result)}
              >
                <div className="result-icon">
                  {result.type === 'user' ? '👤' : '💻'}
                </div>
                <div className="result-content">
                  <div className="result-name">{result.name}</div>
                  <div className="result-type">{result.type === 'user' ? 'User' : 'Asset'}</div>
                  {result.additional_info && (
                    <div className="result-info">{result.additional_info}</div>
                  )}
                </div>
              </div>
            ))}
            
            {searchResults.length === 0 && searchTerm.length >= 2 && !isLoading && (
              <div className="no-results">
                No users or assets found matching "{searchTerm}"
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}