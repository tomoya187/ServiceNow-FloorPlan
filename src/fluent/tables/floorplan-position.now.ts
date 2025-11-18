import '@servicenow/sdk/global'
import { Table, StringColumn, ReferenceColumn, IntegerColumn, ChoiceColumn } from '@servicenow/sdk/core'

export const x_1867688_floorpla_floorplan_position = Table({
    name: 'x_1867688_floorpla_floorplan_position',
    label: 'Floorplan Position',
    schema: {
        floorplan: ReferenceColumn({ 
            label: 'Floorplan',
            referenceTable: 'x_1867688_floorpla_floorplan',
            mandatory: true 
        }),
        item_type: ChoiceColumn({
            label: 'Item Type',
            choices: {
                user: { label: 'User', sequence: 0 },
                asset: { label: 'Asset', sequence: 1 }
            },
            dropdown: 'dropdown_with_none',
            mandatory: true
        }),
        user_ref: ReferenceColumn({ 
            label: 'User',
            referenceTable: 'sys_user'
        }),
        asset_ref: ReferenceColumn({ 
            label: 'Asset',
            referenceTable: 'cmdb_ci'
        }),
        x_position: IntegerColumn({ 
            label: 'X Position',
            mandatory: true,
            min: 0 
        }),
        y_position: IntegerColumn({ 
            label: 'Y Position',
            mandatory: true,
            min: 0 
        }),
        icon_url: StringColumn({ 
            label: 'Custom Icon URL', 
            maxLength: 500 
        }),
        label_text: StringColumn({ 
            label: 'Custom Label', 
            maxLength: 100 
        })
    },
    display: 'floorplan',
    actions: ['create', 'read', 'update', 'delete'],
    accessible_from: 'public',
    allow_web_service_access: true
})