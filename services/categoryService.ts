
import { RequestCategory } from '../types';

// Initialize with default enum values
let currentCategories: string[] = Object.values(RequestCategory);

export const CategoryService = {
  // Get all available categories
  getAllCategories: async (): Promise<string[]> => {
    return new Promise((resolve) => {
      // Simulate network delay
      setTimeout(() => resolve([...currentCategories]), 300);
    });
  },

  // Add a new category/topic
  addCategory: async (newCategory: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!currentCategories.includes(newCategory)) {
          currentCategories.push(newCategory);
          resolve(true);
        } else {
          resolve(false); // Duplicate
        }
      }, 300);
    });
  },

  // Remove a category
  deleteCategory: async (categoryToDelete: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Prevent deleting if it's the last one (optional rule)
        if (currentCategories.length <= 1) {
            resolve(false);
            return;
        }
        currentCategories = currentCategories.filter(c => c !== categoryToDelete);
        resolve(true);
      }, 300);
    });
  },

  // Reset to defaults
  resetDefaults: async (): Promise<void> => {
    return new Promise((resolve) => {
        currentCategories = Object.values(RequestCategory);
        resolve();
    });
  }
};
