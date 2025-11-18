import '@servicenow/sdk/global'
import { Table, StringColumn, BooleanColumn } from '@servicenow/sdk/core'

export const x_1867688_floorpla_floorplan = Table({
    name: 'x_1867688_floorpla_floorplan',
    label: 'Floorplan',
    schema: {
        name: StringColumn({ 
            label: 'Floorplan Name', 
            maxLength: 100,
            mandatory: true 
        }),
        description: StringColumn({ 
            label: 'Description', 
            maxLength: 255 
        }),
        image_url: StringColumn({ 
            label: 'Image URL', 
            maxLength: 500,
            mandatory: true 
        }),
        width: StringColumn({ 
            label: 'Image Width (px)', 
            maxLength: 10,
            default: '800' 
        }),
        height: StringColumn({ 
            label: 'Image Height (px)', 
            maxLength: 10,
            default: '600' 
        }),
        active: BooleanColumn({ 
            label: 'Active', 
            default: 'true' 
        })
    },
    display: 'name',
    actions: ['create', 'read', 'update', 'delete'],
    accessible_from: 'public',
    allow_web_service_access: true
})