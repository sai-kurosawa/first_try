import { Organization } from './organization.entity';

describe('Organization Entity', () => {
  describe('reconstitute', () => {
    it('should reconstitute an organization from persistence data', () => {
      const props = {
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const organization = Organization.reconstitute(props);

      expect(organization.id).toBe('org-123');
      expect(organization.code).toBe('ORG001');
      expect(organization.name).toBe('Test Organization');
      expect(organization.isActive).toBe(true);
    });

    it('should reconstitute an organization with all optional fields', () => {
      const props = {
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        logo: 'https://example.com/logo.png',
        siteName: 'Test Site',
        description: 'Test Description',
        imageUrl: 'https://example.com/image.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const organization = Organization.reconstitute(props);

      expect(organization.logo).toBe('https://example.com/logo.png');
      expect(organization.siteName).toBe('Test Site');
      expect(organization.description).toBe('Test Description');
      expect(organization.imageUrl).toBe('https://example.com/image.jpg');
    });

    it('should reconstitute an organization with null optional fields', () => {
      const props = {
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const organization = Organization.reconstitute(props);

      expect(organization.logo).toBeNull();
      expect(organization.siteName).toBeNull();
      expect(organization.description).toBeNull();
      expect(organization.imageUrl).toBeNull();
    });

    it('should create different organizations with different props', () => {
      const org1 = Organization.reconstitute({
        id: 'org-1',
        code: 'ORG001',
        name: 'Organization 1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const org2 = Organization.reconstitute({
        id: 'org-2',
        code: 'ORG002',
        name: 'Organization 2',
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(org1.id).not.toBe(org2.id);
      expect(org1.code).not.toBe(org2.code);
      expect(org1.name).not.toBe(org2.name);
      expect(org1.isActive).not.toBe(org2.isActive);
    });
  });

  describe('getters', () => {
    it('should return correct id', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.id).toBe('org-123');
    });

    it('should return correct code', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.code).toBe('ORG001');
    });

    it('should return correct name', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.name).toBe('Test Organization');
    });

    it('should return correct isActive', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.isActive).toBe(false);
    });

    it('should return correct logo', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        logo: 'https://example.com/logo.png',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.logo).toBe('https://example.com/logo.png');
    });

    it('should return correct siteName', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        siteName: 'Test Site',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.siteName).toBe('Test Site');
    });

    it('should return correct description', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        description: 'Test Description',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.description).toBe('Test Description');
    });

    it('should return correct imageUrl', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        imageUrl: 'https://example.com/image.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.imageUrl).toBe('https://example.com/image.jpg');
    });

    it('should return correct email', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        email: 'test@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.email).toBe('test@example.com');
    });

    it('should return correct address', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        address: 'Tokyo, Japan',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.address).toBe('Tokyo, Japan');
    });

    it('should return correct phone', () => {
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        phone: '03-1234-5678',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(organization.phone).toBe('03-1234-5678');
    });

    it('should return correct createdAt', () => {
      const createdAt = new Date('2024-01-01');
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        createdAt,
        updatedAt: new Date(),
      });

      expect(organization.createdAt).toEqual(createdAt);
    });

    it('should return correct updatedAt', () => {
      const updatedAt = new Date('2024-01-02');
      const organization = Organization.reconstitute({
        id: 'org-123',
        code: 'ORG001',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt,
      });

      expect(organization.updatedAt).toEqual(updatedAt);
    });
  });

  describe('create', () => {
    it('should create an organization with required fields', () => {
      const organization = Organization.create({
        code: 'ORG001',
        name: 'Test Organization',
      });

      expect(organization.code).toBe('ORG001');
      expect(organization.name).toBe('Test Organization');
      expect(organization.isActive).toBe(true);
      expect(organization.id).toBeDefined();
      expect(organization.createdAt).toBeDefined();
      expect(organization.updatedAt).toBeDefined();
    });

    it('should create an organization with all fields', () => {
      const organization = Organization.create({
        code: 'ORG001',
        name: 'Test Organization',
        email: 'test@example.com',
        address: 'Tokyo, Japan',
        phone: '03-1234-5678',
        logo: 'https://example.com/logo.png',
        siteName: 'Test Site',
        description: 'Test Description',
        imageUrl: 'https://example.com/image.jpg',
        isActive: false,
      });

      expect(organization.email).toBe('test@example.com');
      expect(organization.address).toBe('Tokyo, Japan');
      expect(organization.phone).toBe('03-1234-5678');
      expect(organization.logo).toBe('https://example.com/logo.png');
      expect(organization.siteName).toBe('Test Site');
      expect(organization.description).toBe('Test Description');
      expect(organization.imageUrl).toBe('https://example.com/image.jpg');
      expect(organization.isActive).toBe(false);
    });

    it('should trim code and name', () => {
      const organization = Organization.create({
        code: '  ORG001  ',
        name: '  Test Organization  ',
      });

      expect(organization.code).toBe('ORG001');
      expect(organization.name).toBe('Test Organization');
    });

    it('should throw error if code is empty', () => {
      expect(() => {
        Organization.create({
          code: '',
          name: 'Test Organization',
        });
      }).toThrow('Organization code cannot be empty');
    });

    it('should throw error if code is only whitespace', () => {
      expect(() => {
        Organization.create({
          code: '   ',
          name: 'Test Organization',
        });
      }).toThrow('Organization code cannot be empty');
    });

    it('should throw error if name is empty', () => {
      expect(() => {
        Organization.create({
          code: 'ORG001',
          name: '',
        });
      }).toThrow('Organization name cannot be empty');
    });

    it('should throw error if name is only whitespace', () => {
      expect(() => {
        Organization.create({
          code: 'ORG001',
          name: '   ',
        });
      }).toThrow('Organization name cannot be empty');
    });
  });

  describe('update', () => {
    const baseOrganization = Organization.reconstitute({
      id: 'org-123',
      code: 'ORG001',
      name: 'Test Organization',
      email: 'old@example.com',
      address: 'Old Address',
      phone: '03-0000-0000',
      isActive: true,
      logo: 'old-logo.png',
      siteName: 'Old Site',
      description: 'Old Description',
      imageUrl: 'old-image.jpg',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    });

    it('should update code', () => {
      const updated = baseOrganization.update({ code: 'ORG002' });
      expect(updated.code).toBe('ORG002');
      expect(updated.name).toBe('Test Organization');
      expect(updated.id).toBe(baseOrganization.id);
      expect(updated.updatedAt).not.toEqual(baseOrganization.updatedAt);
    });

    it('should update name', () => {
      const updated = baseOrganization.update({ name: 'Updated Name' });
      expect(updated.name).toBe('Updated Name');
      expect(updated.code).toBe('ORG001');
    });

    it('should update email', () => {
      const updated = baseOrganization.update({ email: 'new@example.com' });
      expect(updated.email).toBe('new@example.com');
    });

    it('should update address', () => {
      const updated = baseOrganization.update({ address: 'New Address' });
      expect(updated.address).toBe('New Address');
    });

    it('should update phone', () => {
      const updated = baseOrganization.update({ phone: '03-9999-9999' });
      expect(updated.phone).toBe('03-9999-9999');
    });

    it('should update logo', () => {
      const updated = baseOrganization.update({ logo: 'new-logo.png' });
      expect(updated.logo).toBe('new-logo.png');
    });

    it('should update siteName', () => {
      const updated = baseOrganization.update({ siteName: 'New Site' });
      expect(updated.siteName).toBe('New Site');
    });

    it('should update description', () => {
      const updated = baseOrganization.update({ description: 'New Description' });
      expect(updated.description).toBe('New Description');
    });

    it('should update imageUrl', () => {
      const updated = baseOrganization.update({ imageUrl: 'new-image.jpg' });
      expect(updated.imageUrl).toBe('new-image.jpg');
    });

    it('should update isActive', () => {
      const updated = baseOrganization.update({ isActive: false });
      expect(updated.isActive).toBe(false);
    });

    it('should update multiple fields', () => {
      const updated = baseOrganization.update({
        code: 'ORG002',
        name: 'Updated Name',
        email: 'new@example.com',
        isActive: false,
      });
      expect(updated.code).toBe('ORG002');
      expect(updated.name).toBe('Updated Name');
      expect(updated.email).toBe('new@example.com');
      expect(updated.isActive).toBe(false);
    });

    it('should trim code and name when updating', () => {
      const updated = baseOrganization.update({
        code: '  ORG002  ',
        name: '  Updated Name  ',
      });
      expect(updated.code).toBe('ORG002');
      expect(updated.name).toBe('Updated Name');
    });

    it('should throw error if code is empty when updating', () => {
      expect(() => {
        baseOrganization.update({ code: '' });
      }).toThrow('Organization code cannot be empty');
    });

    it('should throw error if name is empty when updating', () => {
      expect(() => {
        baseOrganization.update({ name: '' });
      }).toThrow('Organization name cannot be empty');
    });

    it('should preserve existing values when not updating', () => {
      const updated = baseOrganization.update({ code: 'ORG002' });
      expect(updated.email).toBe('old@example.com');
      expect(updated.address).toBe('Old Address');
      expect(updated.phone).toBe('03-0000-0000');
      expect(updated.logo).toBe('old-logo.png');
      expect(updated.siteName).toBe('Old Site');
      expect(updated.description).toBe('Old Description');
      expect(updated.imageUrl).toBe('old-image.jpg');
      expect(updated.isActive).toBe(true);
      expect(updated.createdAt).toEqual(baseOrganization.createdAt);
    });
  });
});
