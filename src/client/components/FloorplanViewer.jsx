import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import ItemPopup from './ItemPopup.jsx';
import './FloorplanViewer.css';

const FloorplanViewer = forwardRef(({ 
  floorplan, 
  isEditMode, 
  service, 
  highlightedPosition, 
  autoShowPopup, 
  onPopupShown 
}, ref) => {
  const [positions, setPositions] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);
  const [assetIcons, setAssetIcons] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef(null);
  const isDraggingRef = useRef(false);

  const floorplanSysId = typeof floorplan.sys_id === 'object' ? floorplan.sys_id.value : floorplan.sys_id;
  const floorplanName = typeof floorplan.name === 'object' ? floorplan.name.display_value : floorplan.name;
  const imageUrl = typeof floorplan.image_url === 'object' ? floorplan.image_url.display_value : floorplan.image_url;
  const imageWidth = typeof floorplan.width === 'object' ? floorplan.width.display_value : floorplan.width;
  const imageHeight = typeof floorplan.height === 'object' ? floorplan.height.display_value : floorplan.height;

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    highlightPosition: (positionId) => {
      // This could be used for additional highlighting logic if needed
      console.log('Highlighting position:', positionId);
    }
  }));

  useEffect(() => {
    loadData();
  }, [floorplanSysId]);

  // Handle auto-popup when search result is found
  useEffect(() => {
    if (autoShowPopup && positions.length > 0) {
      console.log('Auto-showing popup for:', autoShowPopup);
      setSelectedItem(autoShowPopup);
      if (onPopupShown) {
        onPopupShown();
      }
    }
  }, [autoShowPopup, positions]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (draggedItem && isEditMode && containerRef.current) {
        e.preventDefault();
        const rect = containerRef.current.getBoundingClientRect();
        const newX = Math.max(10, Math.min(e.clientX - rect.left - 10, parseInt(imageWidth) - 30));
        const newY = Math.max(10, Math.min(e.clientY - rect.top - 10, parseInt(imageHeight) - 30));
        
        setPositions(prev => prev.map(pos => {
          const posSysId = typeof pos.sys_id === 'object' ? pos.sys_id.value : pos.sys_id;
          const draggedSysId = typeof draggedItem.sys_id === 'object' ? draggedItem.sys_id.value : draggedItem.sys_id;
          
          return posSysId === draggedSysId 
            ? { ...pos, x_position: newX, y_position: newY }
            : pos;
        }));
      }
    };

    const handleMouseUp = async () => {
      if (draggedItem && isEditMode && isDraggingRef.current) {
        const updatedPosition = positions.find(pos => {
          const posSysId = typeof pos.sys_id === 'object' ? pos.sys_id.value : pos.sys_id;
          const draggedSysId = typeof draggedItem.sys_id === 'object' ? draggedItem.sys_id.value : draggedItem.sys_id;
          return posSysId === draggedSysId;
        });
        
        if (updatedPosition) {
          try {
            const sysId = typeof updatedPosition.sys_id === 'object' ? updatedPosition.sys_id.value : updatedPosition.sys_id;
            await service.updatePosition(sysId, {
              x_position: updatedPosition.x_position,
              y_position: updatedPosition.y_position
            });
            console.log('Position updated successfully');
          } catch (error) {
            console.error('Error updating position:', error);
            loadPositions();
          }
        }
      }
      setDraggedItem(null);
      isDraggingRef.current = false;
    };

    if (isEditMode) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggedItem, isEditMode, positions, imageWidth, imageHeight]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      await Promise.all([loadPositions(), loadAssetIcons()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPositions = async () => {
    try {
      const data = await service.getPositions(floorplanSysId);
      console.log('Loaded positions:', data);
      setPositions(data);
    } catch (error) {
      console.error('Error loading positions:', error);
    }
  };

  const loadAssetIcons = async () => {
    try {
      const icons = await service.getAssetIcons();
      console.log('Loaded asset icons:', icons);
      const iconMap = {};
      icons.forEach(icon => {
        const category = typeof icon.asset_category === 'object' ? icon.asset_category.display_value : icon.asset_category;
        const subcategory = typeof icon.subcategory === 'object' ? icon.subcategory.display_value : icon.subcategory;
        const iconUrl = typeof icon.icon_url === 'object' ? icon.icon_url.display_value : icon.icon_url;
        
        if (category && iconUrl) {
          const key = subcategory ? `${category}_${subcategory}` : category;
          iconMap[key.toLowerCase()] = iconUrl;
        }
      });
      console.log('Asset icon map:', iconMap);
      setAssetIcons(iconMap);
    } catch (error) {
      console.error('Error loading asset icons:', error);
    }
  };

  const handleCircleClick = (position, e) => {
    e.stopPropagation();
    if (!isEditMode && !isDraggingRef.current) {
      console.log('Selected position:', position);
      setSelectedItem(position);
    }
  };

  const handleMouseDown = (e, position) => {
    if (isEditMode) {
      e.preventDefault();
      e.stopPropagation();
      isDraggingRef.current = true;
      setDraggedItem(position);
    }
  };

  const closePopup = () => {
    setSelectedItem(null);
  };

  const getCircleStyle = (position) => {
    // Extract and normalize item type
    const itemTypeDisplay = typeof position.item_type === 'object' ? position.item_type.display_value : position.item_type;
    const itemTypeValue = typeof position.item_type === 'object' ? position.item_type.value : position.item_type;
    const itemType = (itemTypeDisplay || itemTypeValue || '').toLowerCase();
    
    const xPos = typeof position.x_position === 'object' ? position.x_position.value : position.x_position;
    const yPos = typeof position.y_position === 'object' ? position.y_position.value : position.y_position;
    const sysId = typeof position.sys_id === 'object' ? position.sys_id.value : position.sys_id;
    
    const baseStyle = {
      left: `${xPos}px`,
      top: `${yPos}px`,
      backgroundColor: itemType === 'user' ? '#4CAF50' : '#2196F3',
      cursor: isEditMode ? 'move' : 'pointer'
    };

    // Add highlighting effect for search results
    if (highlightedPosition === sysId) {
      baseStyle.boxShadow = '0 0 20px 5px #ffeb3b';
      baseStyle.zIndex = 100;
      baseStyle.transform = 'scale(1.3)';
      baseStyle.transition = 'all 0.3s ease';
    }

    return baseStyle;
  };

  const getAssetIcon = (position) => {
    const customIcon = typeof position.icon_url === 'object' ? position.icon_url.display_value : position.icon_url;
    if (customIcon && customIcon.trim() !== '') {
      console.log('Using custom icon:', customIcon);
      return customIcon;
    }

    // Try to get icon from asset category
    if (position.asset_category) {
      const category = typeof position.asset_category === 'object' ? position.asset_category.display_value : position.asset_category;
      const subcategory = typeof position.asset_subcategory === 'object' ? position.asset_subcategory.display_value : position.asset_subcategory;
      
      const key = subcategory ? `${category}_${subcategory}`.toLowerCase() : category.toLowerCase();
      const iconUrl = assetIcons[key];
      console.log('Looking for icon with key:', key, 'found:', iconUrl);
      if (iconUrl) return iconUrl;
    }

    return null;
  };

  const getUserInitials = (position) => {
    // Use the display_value from the user reference
    const userRefDisplay = typeof position.user_ref === 'object' ? position.user_ref.display_value : position.user_ref;
    
    console.log('Getting initials for user:', userRefDisplay);
    
    if (!userRefDisplay || userRefDisplay.trim() === '') {
      return 'U';
    }

    // Extract first and last initials from user name
    const names = userRefDisplay.trim().split(/\s+/);
    console.log('Split names:', names);
    
    if (names.length >= 2) {
      // First letter of first name + first letter of last name
      const initials = (names[0][0] + names[names.length - 1][0]).toUpperCase();
      console.log('Generated initials:', initials);
      return initials;
    } else if (names.length === 1 && names[0].length >= 2) {
      // If only one name, take first two letters
      const initials = names[0].substring(0, 2).toUpperCase();
      console.log('Generated single-name initials:', initials);
      return initials;
    }
    
    console.log('Fallback to U');
    return 'U';
  };

  const getCircleContent = (position) => {
    // Extract and normalize item type
    const itemTypeDisplay = typeof position.item_type === 'object' ? position.item_type.display_value : position.item_type;
    const itemTypeValue = typeof position.item_type === 'object' ? position.item_type.value : position.item_type;
    const itemType = (itemTypeDisplay || itemTypeValue || '').toLowerCase();
    
    const customLabel = typeof position.label_text === 'object' ? position.label_text.display_value : position.label_text;
    
    console.log('Getting circle content for:', { itemType, itemTypeDisplay, itemTypeValue });
    
    if (customLabel && customLabel.trim() !== '') {
      return <span className="circle-text">{customLabel.substring(0, 3)}</span>;
    }

    if (itemType === 'user') {
      const initials = getUserInitials(position);
      return <span className="circle-text">{initials}</span>;
    } else if (itemType === 'asset') {
      const iconUrl = getAssetIcon(position);
      
      if (iconUrl) {
        // Only show the icon for assets, no text fallback
        return (
          <img 
            src={iconUrl} 
            alt="Asset" 
            className="asset-icon" 
            onError={(e) => {
              console.log('Icon failed to load:', iconUrl);
              // Hide the image and show a small dot instead
              e.target.style.display = 'none';
            }}
            onLoad={() => {
              console.log('Icon loaded successfully:', iconUrl);
            }}
          />
        );
      } else {
        // For assets without icons, show a small generic asset symbol
        return <span className="circle-text">📦</span>;
      }
    }

    return <span className="circle-text">{itemType ? itemType[0].toUpperCase() : '?'}</span>;
  };

  const getCircleLabel = (position) => {
    const itemTypeDisplay = typeof position.item_type === 'object' ? position.item_type.display_value : position.item_type;
    const itemTypeValue = typeof position.item_type === 'object' ? position.item_type.value : position.item_type;
    const itemType = (itemTypeDisplay || itemTypeValue || '').toLowerCase();
    
    const customLabel = typeof position.label_text === 'object' ? position.label_text.display_value : position.label_text;
    const userRefDisplay = typeof position.user_ref === 'object' ? position.user_ref.display_value : position.user_ref;
    const assetRefDisplay = typeof position.asset_ref === 'object' ? position.asset_ref.display_value : position.asset_ref;
    
    if (customLabel && customLabel.trim() !== '') return customLabel;
    if (itemType === 'user' && userRefDisplay && userRefDisplay.trim() !== '') return userRefDisplay;
    if (itemType === 'asset' && assetRefDisplay && assetRefDisplay.trim() !== '') return assetRefDisplay;
    return itemTypeDisplay || itemType;
  };

  if (isLoading) {
    return (
      <div className="viewer-container">
        <div className="loading">Loading floorplan data...</div>
      </div>
    );
  }

  return (
    <div className="viewer-container">
      <h2>Floorplan: {floorplanName}</h2>
      
      <div 
        className={`floorplan-container ${isEditMode ? 'edit-mode' : ''}`}
        ref={containerRef}
        style={{ 
          width: `${imageWidth}px`, 
          height: `${imageHeight}px` 
        }}
      >
        <img 
          src={imageUrl} 
          alt={floorplanName}
          className="floorplan-image"
          draggable={false}
        />
        
        {positions.map(position => {
          const sysId = typeof position.sys_id === 'object' ? position.sys_id.value : position.sys_id;
          const isHighlighted = highlightedPosition === sysId;
          
          return (
            <div
              key={sysId}
              data-position-id={sysId}
              className={`position-circle ${isHighlighted ? 'highlighted' : ''}`}
              style={getCircleStyle(position)}
              onClick={(e) => handleCircleClick(position, e)}
              onMouseDown={(e) => handleMouseDown(e, position)}
              title={getCircleLabel(position)}
            >
              {getCircleContent(position)}
              <span className="circle-label">
                {getCircleLabel(position)}
              </span>
            </div>
          );
        })}
      </div>

      {selectedItem && (
        <ItemPopup 
          position={selectedItem}
          onClose={closePopup}
          service={service}
        />
      )}
    </div>
  );
});

FloorplanViewer.displayName = 'FloorplanViewer';

export default FloorplanViewer;