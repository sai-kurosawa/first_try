import * as types from './types';

describe('types', () => {
  it('should export mockStaffData', () => {
    expect(types.mockStaffData).toBeDefined();
    expect(Array.isArray(types.mockStaffData)).toBe(true);
    expect(types.mockStaffData.length).toBeGreaterThan(0);
  });

  it('should export mockRolePermissions', () => {
    expect(types.mockRolePermissions).toBeDefined();
    expect(Array.isArray(types.mockRolePermissions)).toBe(true);
    expect(types.mockRolePermissions.length).toBeGreaterThan(0);
  });
});
