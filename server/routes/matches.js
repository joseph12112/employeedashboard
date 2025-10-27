import express from 'express';
import Match from '../models/Match.js';

const router = express.Router();

// Get all employees
router.get('/', async (req, res) => {
  try {
    const employees = await Match.find();
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new employee
router.post('/', async (req, res) => {
  const employee = new Match({
    name: req.body.name,
    designation: req.body.designation,
    location: req.body.location,
    salary: Number(req.body.salary)
  });

  try {
    const newEmployee = await employee.save();
    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a match manually if needed
router.delete('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (match) {
      await Match.deleteOne({ _id: match._id });
      res.json({ message: 'Match deleted' });
    } else {
      res.status(404).json({ message: 'Match not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;