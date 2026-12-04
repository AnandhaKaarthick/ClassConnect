import {
  validateAssignmentInput,
  validateClassSlot,
  validateEmail,
  validateName,
  validatePassword,
  validateSubjectName,
} from '../utils/validators';

describe('validators', () => {
  test('validateEmail handles empty, invalid, and valid emails', () => {
    expect(validateEmail('')).toBe('Email is required');
    expect(validateEmail('not-an-email')).toBe('Enter a valid email');
    expect(validateEmail('student@classconnect.app')).toBeNull();
  });

  test('validatePassword enforces >= 6 chars', () => {
    expect(validatePassword('')).toBe('Password is required');
    expect(validatePassword('12345')).toBe('Password must be at least 6 characters');
    expect(validatePassword('Class@123')).toBeNull();
  });

  test('validateName enforces >= 2 chars', () => {
    expect(validateName('   ')).toBe('Name is required');
    expect(validateName('A')).toBe('Name must be at least 2 characters');
    expect(validateName('Anandha')).toBeNull();
  });

  test('validateSubjectName enforces uniqueness case-insensitively', () => {
    const existing = ['Data Structures', 'DBMS'];
    expect(validateSubjectName('', existing)).toBe('Subject name is required');
    expect(validateSubjectName('data structures', existing)).toBe(
      'A subject with this name already exists'
    );
    expect(validateSubjectName('Data Structures', existing, 'data structures')).toBeNull();
    expect(validateSubjectName('Operating Systems', existing)).toBeNull();
  });

  test('validateClassSlot requires end > start', () => {
    expect(
      validateClassSlot({ weekday: 1, start: '10:00', end: '09:00', room: 'A1' })
    ).toBe('End time must be after start time');
    expect(
      validateClassSlot({ weekday: 1, start: '09:00', end: '09:00', room: 'A1' })
    ).toBe('End time must be after start time');
    expect(
      validateClassSlot({ weekday: 1, start: '09:00', end: '10:00', room: 'A1' })
    ).toBeNull();
  });

  test('validateAssignmentInput checks required fields', () => {
    const errors = validateAssignmentInput({
      title: '   ',
      subjectId: '',
      deadline: '',
    });
    expect(errors.title).toBe('Title is required');
    expect(errors.subjectId).toBe('Choose a subject');
    expect(errors.deadline).toBe('Pick a deadline');

    const valid = validateAssignmentInput({
      title: 'Lab 1',
      subjectId: 'sub-1',
      deadline: new Date().toISOString(),
    });
    expect(valid).toEqual({ title: null, subjectId: null, deadline: null });
  });
});
