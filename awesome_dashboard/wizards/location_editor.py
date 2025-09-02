from odoo import api, fields, models


class AwesomeDashboardWizard(models.TransientModel):
    _name = 'awesome.dashboard.wizard'
    _description = 'Awesome Dashboard Wizard'

    location_id = fields.Many2one('stock.location', string='Location')
    name = fields.Char(related='location_id.name', string='Location Name', readonly=True)
    color = fields.Integer(string='Fill Color')
