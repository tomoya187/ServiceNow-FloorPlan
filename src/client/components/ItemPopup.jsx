import React, { useState, useEffect } from 'react';
import './ItemPopup.css';

export default function ItemPopup({ position, onClose, service }) {
  const [itemDetails, setItemDetails] = useState(null);
  const [assignedAssets, setAssignedAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Extract values properly with case-insensitive comparison
  const itemTypeDisplay = typeof position.item_type === 'object' ? position.item_type.display_value : position.item_type;
  const itemTypeValue = typeof position.item_type === 'object' ? position.item_type.value : position.item_type;
  const itemType = (itemTypeDisplay || itemTypeValue || '').toLowerCase(); // Normalize to lowercase
  
  const userRef = typeof position.user_ref === 'object' ? position.user_ref.value : position.user_ref;
  const assetRef = typeof position.asset_ref === 'object' ? position.asset_ref.value : position.asset_ref;
  const userRefDisplay = typeof position.user_ref === 'object' ? position.user_ref.display_value : position.user_ref;
  const assetRefDisplay = typeof position.asset_ref === 'object' ? position.asset_ref.display_value : position.asset_ref;

  console.log('ItemPopup validation:', {
    itemTypeDisplay,
    itemTypeValue,
    itemType,
    userRef,
    assetRef,
    userRefDisplay,
    assetRefDisplay
  });

  useEffect(() => {
    loadItemDetails();
  }, [position]);

  const loadItemDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (itemType === 'user' && userRef && userRef.trim() !== '') {
        console.log('Loading user details for:', userRef);
        const details = await service.getUserDetails(userRef);
        console.log('User details loaded:', details);
        setItemDetails(details);
        
        // Load assigned assets for the user
        console.log('Loading assigned assets for user:', userRef);
        const assets = await service.getAssignedAssets(userRef);
        console.log('Assigned assets loaded:', assets);
        setAssignedAssets(assets);
      } else if (itemType === 'asset' && assetRef && assetRef.trim() !== '') {
        console.log('Loading asset details for:', assetRef);
        const details = await service.getAssetDetails(assetRef);
        console.log('Asset details loaded:', details);
        setItemDetails(details);
      } else {
        console.log('No valid reference found:', { itemType, userRef, assetRef });
        setError(`No valid reference found for ${itemType}. User ref: "${userRef}", Asset ref: "${assetRef}"`);
      }
    } catch (error) {
      console.error('Error loading item details:', error);
      setError(`Error loading details: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const openUserPage = (userId) => {
    const baseUrl = window.location.origin;
    window.open(`${baseUrl}/sys_user.do?sys_id=${userId}`, '_blank');
  };

  const openAssetPage = (assetId) => {
    const baseUrl = window.location.origin;
    window.open(`${baseUrl}/cmdb_ci.do?sys_id=${assetId}`, '_blank');
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const renderUserDetails = () => {
    if (!itemDetails) {
      return (
        <div className="item-details">
          <h3>👤 User Information</h3>
          <p><strong>Name:</strong> {userRefDisplay || 'Unknown User'}</p>
          <p><em>Limited information available</em></p>
          {userRef && (
            <p><strong>User ID:</strong> {userRef}</p>
          )}
        </div>
      );
    }

    const name = typeof itemDetails.name === 'object' ? itemDetails.name.display_value : itemDetails.name;
    const firstName = typeof itemDetails.first_name === 'object' ? itemDetails.first_name.display_value : itemDetails.first_name;
    const lastName = typeof itemDetails.last_name === 'object' ? itemDetails.last_name.display_value : itemDetails.last_name;
    const email = typeof itemDetails.email === 'object' ? itemDetails.email.display_value : itemDetails.email;
    const department = typeof itemDetails.department === 'object' ? itemDetails.department.display_value : itemDetails.department;
    const title = typeof itemDetails.title === 'object' ? itemDetails.title.display_value : itemDetails.title;
    const phone = typeof itemDetails.phone === 'object' ? itemDetails.phone.display_value : itemDetails.phone;
    const userName = typeof itemDetails.user_name === 'object' ? itemDetails.user_name.display_value : itemDetails.user_name;
    const sysId = typeof itemDetails.sys_id === 'object' ? itemDetails.sys_id.value : itemDetails.sys_id;

    const displayName = name || `${firstName || ''} ${lastName || ''}`.trim() || userRefDisplay || 'Unknown User';

    return (
      <div className="item-details">
        <h3>
          <span 
            className="clickable-name" 
            onClick={() => openUserPage(sysId)}
            title="Click to open user page"
          >
            👤 {displayName}
          </span>
        </h3>
        {email && <p><strong>Email:</strong> {email}</p>}
        {title && <p><strong>Title:</strong> {title}</p>}
        {department && <p><strong>Department:</strong> {department}</p>}
        {phone && <p><strong>Phone:</strong> {phone}</p>}
        {userName && <p><strong>Username:</strong> {userName}</p>}

        {assignedAssets.length > 0 && (
          <div className="assigned-assets">
            <h4>Assigned Assets ({assignedAssets.length})</h4>
            <ul>
              {assignedAssets.map(asset => {
                const assetSysId = typeof asset.sys_id === 'object' ? asset.sys_id.value : asset.sys_id;
                const assetName = typeof asset.name === 'object' ? asset.name.display_value : asset.name;
                const assetDisplay = typeof asset.display_name === 'object' ? asset.display_name.display_value : asset.display_name;
                const assetTag = typeof asset.asset_tag === 'object' ? asset.asset_tag.display_value : asset.asset_tag;
                
                return (
                  <li key={assetSysId}>
                    <span 
                      className="clickable-asset"
                      onClick={() => openAssetPage(assetSysId)}
                      title="Click to open asset page"
                    >
                      💻 {assetDisplay || assetName || assetSysId}
                      {assetTag && <span className="asset-tag"> ({assetTag})</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {assignedAssets.length === 0 && (
          <div className="no-assets">
            <p><em>No assets assigned to this user.</em></p>
          </div>
        )}
      </div>
    );
  };

  const renderAssetDetails = () => {
    if (!itemDetails) {
      return (
        <div className="item-details">
          <h3>💻 Asset Information</h3>
          <p><strong>Name:</strong> {assetRefDisplay || 'Unknown Asset'}</p>
          <p><em>Limited information available</em></p>
          {assetRef && (
            <p><strong>Asset ID:</strong> {assetRef}</p>
          )}
        </div>
      );
    }

    const name = typeof itemDetails.name === 'object' ? itemDetails.name.display_value : itemDetails.name;
    const displayName = typeof itemDetails.display_name === 'object' ? itemDetails.display_name.display_value : itemDetails.display_name;
    const category = typeof itemDetails.category === 'object' ? itemDetails.category.display_value : itemDetails.category;
    const subcategory = typeof itemDetails.subcategory === 'object' ? itemDetails.subcategory.display_value : itemDetails.subcategory;
    const assetTag = typeof itemDetails.asset_tag === 'object' ? itemDetails.asset_tag.display_value : itemDetails.asset_tag;
    const assignedTo = typeof itemDetails.assigned_to === 'object' ? itemDetails.assigned_to.display_value : itemDetails.assigned_to;
    const location = typeof itemDetails.location === 'object' ? itemDetails.location.display_value : itemDetails.location;
    const modelNumber = typeof itemDetails.model_number === 'object' ? itemDetails.model_number.display_value : itemDetails.model_number;
    const serialNumber = typeof itemDetails.serial_number === 'object' ? itemDetails.serial_number.display_value : itemDetails.serial_number;
    const shortDescription = typeof itemDetails.short_description === 'object' ? itemDetails.short_description.display_value : itemDetails.short_description;
    const sysId = typeof itemDetails.sys_id === 'object' ? itemDetails.sys_id.value : itemDetails.sys_id;

    const assetDisplayName = displayName || name || assetRefDisplay || 'Unknown Asset';

    return (
      <div className="item-details">
        <h3>
          <span 
            className="clickable-name"
            onClick={() => openAssetPage(sysId)}
            title="Click to open asset page"
          >
            💻 {assetDisplayName}
          </span>
        </h3>
        {shortDescription && <p><strong>Description:</strong> {shortDescription}</p>}
        {category && <p><strong>Category:</strong> {category}</p>}
        {subcategory && <p><strong>Subcategory:</strong> {subcategory}</p>}
        {assetTag && <p><strong>Asset Tag:</strong> {assetTag}</p>}
        {modelNumber && <p><strong>Model:</strong> {modelNumber}</p>}
        {serialNumber && <p><strong>Serial Number:</strong> {serialNumber}</p>}
        {assignedTo && <p><strong>Assigned To:</strong> {assignedTo}</p>}
        {location && <p><strong>Location:</strong> {location}</p>}
      </div>
    );
  };

  return (
    <div className="popup-overlay" onClick={handleOverlayClick}>
      <div className="popup-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>×</button>
        
        {isLoading && (
          <div className="loading">Loading details...</div>
        )}
        
        {error && (
          <div className="error">
            <p>Error: {error}</p>
            <details>
              <summary>Debug Information</summary>
              <pre>{JSON.stringify(position, null, 2)}</pre>
            </details>
          </div>
        )}
        
        {!isLoading && !error && (
          <>
            {itemType === 'user' ? renderUserDetails() : renderAssetDetails()}
          </>
        )}
        
        {!isLoading && !error && !itemDetails && (
          <div className="fallback">
            <h3>Item Information</h3>
            <p><strong>Type:</strong> {itemTypeDisplay}</p>
            <p><strong>Display:</strong> {itemType === 'user' ? userRefDisplay : assetRefDisplay}</p>
            <p><em>No additional details available</em></p>
          </div>
        )}
      </div>
    </div>
  );
}