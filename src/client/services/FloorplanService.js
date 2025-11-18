export class FloorplanService {
  constructor() {
    this.baseUrl = '/api/now/table';
  }

  async makeRequest(url, options = {}) {
    try {
      console.log('Making request to:', url);
      const response = await fetch(url, {
        ...options,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-UserToken': window.g_ck,
          ...options.headers
        }
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        let errorMsg = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          console.log('Error response data:', errorData);
          if (errorData.error && errorData.error.message) {
            errorMsg = errorData.error.message;
          }
        } catch (e) {
          console.log('Could not parse error JSON');
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      console.log('Response data:', data);
      return data.result || data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Get all active floorplans
  async getFloorplans() {
    const params = new URLSearchParams({
      sysparm_query: 'active=true',
      sysparm_display_value: 'all',
      sysparm_fields: 'sys_id,name,description,image_url,width,height'
    });

    return await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan?${params}`);
  }

  // Get all positions for a specific floorplan with enriched asset data
  async getPositions(floorplanSysId) {
    const params = new URLSearchParams({
      sysparm_query: `floorplan=${floorplanSysId}`,
      sysparm_display_value: 'all'
    });

    const positions = await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan_position?${params}`);
    console.log('Raw positions:', positions);
    
    // Enrich positions with asset category data for icon mapping
    const enrichedPositions = await Promise.all(positions.map(async (position) => {
      const itemType = typeof position.item_type === 'object' ? position.item_type.display_value : position.item_type;
      const assetRef = typeof position.asset_ref === 'object' ? position.asset_ref.value : position.asset_ref;
      
      if (itemType === 'asset' && assetRef) {
        try {
          const assetParams = new URLSearchParams({
            sysparm_display_value: 'all',
            sysparm_fields: 'category,subcategory'
          });
          
          const assetData = await this.makeRequest(`${this.baseUrl}/cmdb_ci/${assetRef}?${assetParams}`);
          position.asset_category = assetData.category;
          position.asset_subcategory = assetData.subcategory;
          console.log('Enriched asset position:', position);
        } catch (error) {
          console.warn('Could not load asset category for', assetRef, error);
        }
      }
      
      return position;
    }));

    console.log('Enriched positions:', enrichedPositions);
    return enrichedPositions;
  }

  // Search for users and assets across the platform
  async searchUsersAndAssets(searchTerm) {
    const results = [];
    
    try {
      // Search users
      const userParams = new URLSearchParams({
        sysparm_query: `nameLIKE${searchTerm}^ORfirst_nameLIKE${searchTerm}^ORlast_nameLIKE${searchTerm}^ORuser_nameLIKE${searchTerm}`,
        sysparm_display_value: 'all',
        sysparm_fields: 'sys_id,name,first_name,last_name,email,title',
        sysparm_limit: '10'
      });

      const users = await this.makeRequest(`${this.baseUrl}/sys_user?${userParams}`);
      
      users.forEach(user => {
        const name = typeof user.name === 'object' ? user.name.display_value : user.name;
        const firstName = typeof user.first_name === 'object' ? user.first_name.display_value : user.first_name;
        const lastName = typeof user.last_name === 'object' ? user.last_name.display_value : user.last_name;
        const email = typeof user.email === 'object' ? user.email.display_value : user.email;
        const title = typeof user.title === 'object' ? user.title.display_value : user.title;
        const sysId = typeof user.sys_id === 'object' ? user.sys_id.value : user.sys_id;
        
        const displayName = name || `${firstName || ''} ${lastName || ''}`.trim();
        
        results.push({
          type: 'user',
          sys_id: sysId,
          name: displayName,
          additional_info: title || email || ''
        });
      });

      // Search assets
      const assetParams = new URLSearchParams({
        sysparm_query: `nameLIKE${searchTerm}^ORdisplay_nameLIKE${searchTerm}^ORasset_tagLIKE${searchTerm}^ORserial_numberLIKE${searchTerm}`,
        sysparm_display_value: 'all',
        sysparm_fields: 'sys_id,name,display_name,asset_tag,category,subcategory',
        sysparm_limit: '10'
      });

      const assets = await this.makeRequest(`${this.baseUrl}/cmdb_ci?${assetParams}`);
      
      assets.forEach(asset => {
        const name = typeof asset.name === 'object' ? asset.name.display_value : asset.name;
        const displayName = typeof asset.display_name === 'object' ? asset.display_name.display_value : asset.display_name;
        const assetTag = typeof asset.asset_tag === 'object' ? asset.asset_tag.display_value : asset.asset_tag;
        const category = typeof asset.category === 'object' ? asset.category.display_value : asset.category;
        const sysId = typeof asset.sys_id === 'object' ? asset.sys_id.value : asset.sys_id;
        
        const assetDisplayName = displayName || name;
        const additionalInfo = assetTag ? `${category || 'Asset'} (${assetTag})` : (category || 'Asset');
        
        results.push({
          type: 'asset',
          sys_id: sysId,
          name: assetDisplayName,
          additional_info: additionalInfo
        });
      });

    } catch (error) {
      console.error('Search failed:', error);
    }

    return results;
  }

  // Find position data for a specific user or asset
  async findPositionData(searchResult) {
    try {
      let query = '';
      if (searchResult.type === 'user') {
        query = `user_ref=${searchResult.sys_id}`;
      } else if (searchResult.type === 'asset') {
        query = `asset_ref=${searchResult.sys_id}`;
      } else {
        throw new Error('Invalid search result type');
      }

      const params = new URLSearchParams({
        sysparm_query: query,
        sysparm_display_value: 'all'
      });

      const positions = await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan_position?${params}`);
      
      if (positions.length === 0) {
        return null; // Not found on any floorplan
      }

      // Get the first position (in case there are multiple)
      const position = positions[0];
      const floorplanRef = typeof position.floorplan === 'object' ? position.floorplan.value : position.floorplan;

      // Get the floorplan details
      const floorplanParams = new URLSearchParams({
        sysparm_display_value: 'all'
      });

      const floorplan = await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan/${floorplanRef}?${floorplanParams}`);

      return {
        position: position,
        floorplan: floorplan,
        allPositions: positions // In case there are multiple positions
      };

    } catch (error) {
      console.error('Error finding position data:', error);
      throw error;
    }
  }

  // Update a position's coordinates
  async updatePosition(positionSysId, data) {
    return await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan_position/${positionSysId}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  // Get user details with better error handling
  async getUserDetails(userSysId) {
    if (!userSysId) {
      throw new Error('User sys_id is required');
    }

    try {
      const params = new URLSearchParams({
        sysparm_display_value: 'all',
        sysparm_fields: 'sys_id,name,email,title,department,phone,user_name,first_name,last_name'
      });

      const user = await this.makeRequest(`${this.baseUrl}/sys_user/${userSysId}?${params}`);
      return user;
    } catch (error) {
      console.error('Failed to load user details:', error);
      throw error;
    }
  }

  // Get asset details with better error handling
  async getAssetDetails(assetSysId) {
    if (!assetSysId) {
      throw new Error('Asset sys_id is required');
    }

    try {
      const params = new URLSearchParams({
        sysparm_display_value: 'all',
        sysparm_fields: 'sys_id,name,display_name,category,subcategory,asset_tag,assigned_to,location,short_description,model_number,serial_number'
      });

      const asset = await this.makeRequest(`${this.baseUrl}/cmdb_ci/${assetSysId}?${params}`);
      return asset;
    } catch (error) {
      console.error('Failed to load asset details:', error);
      throw error;
    }
  }

  // Get assets assigned to a user
  async getAssignedAssets(userSysId) {
    if (!userSysId) {
      return [];
    }

    try {
      const params = new URLSearchParams({
        sysparm_query: `assigned_to=${userSysId}`,
        sysparm_display_value: 'all',
        sysparm_fields: 'sys_id,name,display_name,category,subcategory,asset_tag'
      });

      const assets = await this.makeRequest(`${this.baseUrl}/cmdb_ci?${params}`);
      return assets || [];
    } catch (error) {
      console.error('Failed to load assigned assets:', error);
      return [];
    }
  }

  // Get asset icons for mapping categories to icons
  async getAssetIcons() {
    try {
      const params = new URLSearchParams({
        sysparm_query: 'active=true',
        sysparm_display_value: 'all'
      });

      const icons = await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_asset_icon?${params}`);
      return icons || [];
    } catch (error) {
      console.error('Failed to load asset icons:', error);
      return [];
    }
  }

  // Create a new position
  async createPosition(data) {
    return await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan_position`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Delete a position
  async deletePosition(positionSysId) {
    return await this.makeRequest(`${this.baseUrl}/x_1867688_floorpla_floorplan_position/${positionSysId}`, {
      method: 'DELETE'
    });
  }
}