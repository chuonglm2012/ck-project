/** @odoo-module **/

import { Component, onWillStart, useRef, useEffect } from '@odoo/owl';
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { loadJS } from "@web/core/assets";
import { getColor } from "@web/core/colors/colors";
import { FormViewDialog } from "@web/views/view_dialogs/form_view_dialog";


class AwesomeDashboard extends Component {
    static template = "awesome_dashboard.AwesomeDashboard";
    setup() {
        this.actionService = useService("action");
        this.dialog = useService("dialog");
        onWillStart(async () => {
            await loadJS("https://unpkg.com/konva@9.3.22/konva.js");
            this.data = await this.fetch_data();
        });
        this.konvaRef = useRef('konva_container');
         useEffect(
            () => {
                 this.stage = new Konva.Stage({
                    container: this.konvaRef.el,
                    width: window.innerWidth,
                    height: window.innerHeight,
                });
                this.layer = new Konva.Layer();
                const cellWidth = 60;
                const cellHeight = 30;
                const rows = 10;
                const cols = 8;
                this.drawMainLayout();
                this.drawLocations(cellWidth, cellHeight, rows, cols);
                this.stage.add(this.layer);
                return () => {
                    this.stage.destroy();
                }
            },
            () => []
        );
    };

    drawMainLayout() {
        this.mainLayout = new Konva.Group({draggable: true});
        const warehouse = new Konva.Rect({
          x: 400,
          y: 120,
          width: 1000,
          height: 600,
          stroke: 'black',
          strokeWidth: 2,
        });
        this.mainLayout.add(warehouse);
        this.drawDoor(420, 720, 'Cửa 1');
        this.drawDoor(520, 720, 'Cửa 2');
        this.drawDoor(620, 720, 'Cửa 3');
        this.drawDoor(700, 720, 'Cửa 4');
        this.drawDoor(800, 720, 'Cửa 5');
        this.drawOutSideLocation(300, 150);
        this.drawOutSideLocation(300, 210);
        this.drawOutSideLocation(300, 270);
        this.drawOutSideLocation(300, 330);
        this.drawOutSideLocation(450, 200, 180, 400);
        this.layer.add(this.mainLayout);
    }

    drawOutSideLocation(x, y, width=50, height=50) {
        const outside = new Konva.Rect({
          x: x,
          y: y,
          width: width,
          height: height,
          stroke: 'black',
          strokeWidth: 2,
        });
        this.mainLayout.add(outside);
    }

    drawDoor(x, y, label) {
      const doorGroup = new Konva.Group();
      const door = new Konva.Rect({
        x: x,
        y: y,
        width: 40,
        height: 10,
        fill: 'gray',
      });
        this.mainLayout.add(door);
      const text = new Konva.Text({
        x: x - 10,
        y: y + 15,
        text: label,
        fontSize: 12,
        fill: 'black',
      });
      doorGroup.add(door);
        doorGroup.add(text);
      this.mainLayout.add(doorGroup);
    }

    openEditForm(cell_id, cell_name, e) {
        e.cancelBubble = true;
        const group = e.target.getParent();
        const rect = group.find('Rect')[0]
         this.dialog.add(FormViewDialog, {
                 title: "Edit location",
                resModel: "awesome.dashboard.wizard",
                context: {
                    default_location_id: rect.attrs.meta.locationID,
                    default_color: parseInt(rect.attrs.meta.colorInt),
                },
                onRecordSaved: async (record) => {
                    const metaData = {
                        label: record.data.name,
                        color: record.data.color,
                        location_id: record.data.location_id[0]};
                    this.updateGroupAfterSave(group, metaData);
                },
            });
    }

     updateGroupAfterSave(group, newData) {
        // find children by name
        const rect = group.find('Rect')[0]
        const label = group.find('Text')[0]

        if (rect) {
            rect.setAttr('meta', { locationID: newData.location_id, colorInt: newData.color });
            rect.fill(getColor(newData.color));
        }
        if (label) {
            label.text(newData.label);
        }
          group.draw();
        }

    async fetch_data() {
        // Simulate fetching data
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    groups: [
                        [
                            [{id: 1, name: 'Item A1', color: '3'}, {id: 2, name: 'Item A2', color: '3'}],
                            [{id: 3, name: 'Item B1', color: '2'}, {id: 4, name: 'Item B2', color: '3'}],
                            [{id: 13, name: 'Item G1', color: '3'}, {id: 14, name: 'Item G2', color: '3'}],
                            [{id: 15, name: 'Item H1', color: '2'}, {id: 16, name: 'Item H2', color: '3'}],
                            [{id: 17, name: 'Item I1', color: '3'}, {id: 18, name: 'Item I2', color: '4'}]
                        ],
                        [
                            [{id: 5, name: 'Item C1'}, {id: 6, name: 'Item C2'}],
                            [{id: 7, name: 'Item D1'}, {id: 8, name: 'Item D2'}],],
                        [
                            [{id: 9, name: 'Item E1'}, {id: 10, name: 'Item E2'}],
                            [{id: 11, name: 'Item F1'}, {id: 12, name: 'Item F2'}],],
                    ],
                });
            }, 1000);
        });
    };

    drawLocations() {
        const initX = 700;
        const initY = 200;
        const cellWidth = 60;
        const cellHeight = 30;
        const groupSpacingX = 200; // horizontal spacing between groups

        this.data.groups.forEach((group, gIndex) => {
            let group_of_cell = new Konva.Group({draggable: true});
            group.forEach((row, rIndex) => {
                row.forEach((cell, cIndex) => {
                    // Add offsets for each group
                    const x = initX + gIndex * groupSpacingX + cIndex * cellWidth;
                    const y = initY + rIndex * cellHeight;
                    const block = new Konva.Group();
                    const color = getColor(cell.color);
                    const rect = new Konva.Rect({
                        x,
                        y,
                        width: cellWidth,
                        height: cellHeight,
                        fill: color || "lightblue",
                        stroke: "black",
                        strokeWidth: 1,
                        cornerRadius: 4,
                        meta: { locationID: cell.id, colorInt: cell.color},
                    });
                    block.on('click', (e) => this.openEditForm(cell.id, cell.name, e));

                    const label = new Konva.Text({
                        x: x + 5,
                        y: y + 5,
                        text: cell.name,
                        fontSize: 12,
                        fontFamily: "Arial",
                        fill: "black",
                        name: "location-label",
                    });

                   block.add(rect);
                   block.add(label);
                   group_of_cell.add(block)
                });
            });
            this.layer.add(group_of_cell);
        });
    }
}

registry.category("actions").add("awesome_dashboard.dashboard", AwesomeDashboard);
