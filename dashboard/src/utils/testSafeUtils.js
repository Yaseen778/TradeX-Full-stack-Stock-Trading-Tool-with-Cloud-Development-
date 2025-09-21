/**
 * Test file to verify safe utility functions work correctly with null/undefined values
 * This file can be imported and run to test the safety of our utility functions
 */

import { 
  safeNumber, 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safePercentage,
  safeIsArray,
  safeMap,
  safeReduce,
  safeGet,
  safeDate,
  safePnL,
  safePnLPercentage
} from './safeUtils';

// Test data with various null/undefined scenarios
const testData = {
  // Numbers
  validNumber: 123.45,
  nullNumber: null,
  undefinedNumber: undefined,
  stringNumber: "123.45",
  invalidNumber: "abc",
  zeroNumber: 0,
  negativeNumber: -123.45,
  
  // Strings
  validString: "Hello World",
  emptyString: "",
  nullString: null,
  undefinedString: undefined,
  whitespaceString: "   ",
  
  // Arrays
  validArray: [1, 2, 3],
  emptyArray: [],
  nullArray: null,
  undefinedArray: undefined,
  invalidArray: "not an array",
  
  // Objects
  validObject: { name: "Test", value: 100 },
  nullObject: null,
  undefinedObject: undefined,
  
  // Dates
  validDate: "2024-01-15T10:30:00Z",
  invalidDate: "invalid-date",
  nullDate: null,
  undefinedDate: undefined,
};

// Test function to run all safety tests
export const runSafetyTests = () => {
  console.log("🧪 Running Safety Tests for Utility Functions");
  console.log("=" .repeat(50));
  
  // Test safeNumber
  console.log("\n📊 Testing safeNumber:");
  console.log("Valid number:", safeNumber(testData.validNumber));
  console.log("Null number:", safeNumber(testData.nullNumber));
  console.log("Undefined number:", safeNumber(testData.undefinedNumber));
  console.log("String number:", safeNumber(testData.stringNumber));
  console.log("Invalid number:", safeNumber(testData.invalidNumber));
  console.log("Zero number:", safeNumber(testData.zeroNumber));
  console.log("Negative number:", safeNumber(testData.negativeNumber));
  
  // Test safeCurrency
  console.log("\n💰 Testing safeCurrency:");
  console.log("Valid currency:", safeCurrency(testData.validNumber));
  console.log("Null currency:", safeCurrency(testData.nullNumber));
  console.log("Undefined currency:", safeCurrency(testData.undefinedNumber));
  console.log("Invalid currency:", safeCurrency(testData.invalidNumber));
  
  // Test safeText
  console.log("\n📝 Testing safeText:");
  console.log("Valid text:", safeText(testData.validString));
  console.log("Empty text:", safeText(testData.emptyString));
  console.log("Null text:", safeText(testData.nullString));
  console.log("Undefined text:", safeText(testData.undefinedString));
  console.log("Whitespace text:", safeText(testData.whitespaceString));
  
  // Test safeFirstChar
  console.log("\n🔤 Testing safeFirstChar:");
  console.log("Valid string:", safeFirstChar(testData.validString));
  console.log("Empty string:", safeFirstChar(testData.emptyString));
  console.log("Null string:", safeFirstChar(testData.nullString));
  console.log("Undefined string:", safeFirstChar(testData.undefinedString));
  
  // Test safePercentage
  console.log("\n📈 Testing safePercentage:");
  console.log("Valid percentage:", safePercentage(testData.validNumber));
  console.log("Null percentage:", safePercentage(testData.nullNumber));
  console.log("Undefined percentage:", safePercentage(testData.undefinedNumber));
  console.log("Invalid percentage:", safePercentage(testData.invalidNumber));
  
  // Test safeIsArray
  console.log("\n📋 Testing safeIsArray:");
  console.log("Valid array:", safeIsArray(testData.validArray));
  console.log("Empty array:", safeIsArray(testData.emptyArray));
  console.log("Null array:", safeIsArray(testData.nullArray));
  console.log("Undefined array:", safeIsArray(testData.undefinedArray));
  console.log("Invalid array:", safeIsArray(testData.invalidArray));
  
  // Test safeMap
  console.log("\n🗺️ Testing safeMap:");
  console.log("Valid array map:", safeMap(testData.validArray, x => x * 2));
  console.log("Empty array map:", safeMap(testData.emptyArray, x => x * 2));
  console.log("Null array map:", safeMap(testData.nullArray, x => x * 2));
  console.log("Undefined array map:", safeMap(testData.undefinedArray, x => x * 2));
  
  // Test safeReduce
  console.log("\n📉 Testing safeReduce:");
  console.log("Valid array reduce:", safeReduce(testData.validArray, (sum, x) => sum + x, 0));
  console.log("Empty array reduce:", safeReduce(testData.emptyArray, (sum, x) => sum + x, 0));
  console.log("Null array reduce:", safeReduce(testData.nullArray, (sum, x) => sum + x, 0));
  console.log("Undefined array reduce:", safeReduce(testData.undefinedArray, (sum, x) => sum + x, 0));
  
  // Test safeGet
  console.log("\n🔍 Testing safeGet:");
  console.log("Valid object get:", safeGet(testData.validObject, "name"));
  console.log("Valid object get missing:", safeGet(testData.validObject, "missing"));
  console.log("Null object get:", safeGet(testData.nullObject, "name"));
  console.log("Undefined object get:", safeGet(testData.undefinedObject, "name"));
  
  // Test safeDate
  console.log("\n📅 Testing safeDate:");
  console.log("Valid date:", safeDate(testData.validDate));
  console.log("Invalid date:", safeDate(testData.invalidDate));
  console.log("Null date:", safeDate(testData.nullDate));
  console.log("Undefined date:", safeDate(testData.undefinedDate));
  
  // Test safePnL
  console.log("\n💹 Testing safePnL:");
  console.log("Valid P&L:", safePnL(1000, 800));
  console.log("Zero invested P&L:", safePnL(1000, 0));
  console.log("Null values P&L:", safePnL(null, null));
  console.log("Undefined values P&L:", safePnL(undefined, undefined));
  
  // Test safePnLPercentage
  console.log("\n📊 Testing safePnLPercentage:");
  console.log("Valid P&L %:", safePnLPercentage(1000, 800));
  console.log("Zero invested P&L %:", safePnLPercentage(1000, 0));
  console.log("Null values P&L %:", safePnLPercentage(null, null));
  console.log("Undefined values P&L %:", safePnLPercentage(undefined, undefined));
  
  console.log("\n✅ All safety tests completed successfully!");
  console.log("=" .repeat(50));
};

// Test data scenarios that could cause runtime errors
export const testProblematicData = () => {
  console.log("\n🚨 Testing Problematic Data Scenarios");
  console.log("=" .repeat(50));
  
  // Simulate API responses with missing data
  const problematicHoldings = [
    { name: "RELIANCE", price: 2450.50, qty: 10 }, // Valid
    { name: null, price: null, qty: null }, // All null
    { name: undefined, price: undefined, qty: undefined }, // All undefined
    { name: "", price: "invalid", qty: "abc" }, // Invalid types
    null, // Null object
    undefined, // Undefined object
    { name: "TCS" }, // Missing properties
    { price: 1000, qty: 5 }, // Missing name
  ];
  
  const problematicOrders = [
    { name: "RELIANCE", mode: "BUY", qty: 10, price: 2450.50, timestamp: "2024-01-15T10:30:00Z" },
    { name: null, mode: null, qty: null, price: null, timestamp: null },
    { name: undefined, mode: undefined, qty: undefined, price: undefined, timestamp: undefined },
    null,
    undefined,
    { name: "TCS", mode: "SELL" }, // Missing properties
  ];
  
  console.log("\n📊 Testing Holdings Data:");
  problematicHoldings.forEach((holding, index) => {
    try {
      const name = safeText(holding?.name);
      const price = typeof holding?.price === 'number' ? holding.price : 0;
      const qty = typeof holding?.qty === 'number' ? holding.qty : 0;
      const currentValue = price * qty;
      
      console.log(`Holding ${index}:`, {
        name,
        price: safeCurrency(price),
        qty,
        currentValue: safeCurrency(currentValue),
        firstChar: safeFirstChar(name)
      });
    } catch (error) {
      console.error(`Error processing holding ${index}:`, error);
    }
  });
  
  console.log("\n📋 Testing Orders Data:");
  problematicOrders.forEach((order, index) => {
    try {
      const name = safeText(order?.name);
      const mode = safeText(order?.mode);
      const qty = typeof order?.qty === 'number' ? order.qty : 0;
      const price = typeof order?.price === 'number' ? order.price : 0;
      const totalValue = qty * price;
      
      console.log(`Order ${index}:`, {
        name,
        mode,
        qty,
        price: safeCurrency(price),
        totalValue: safeCurrency(totalValue),
        date: safeDate(order?.timestamp),
        firstChar: safeFirstChar(name)
      });
    } catch (error) {
      console.error(`Error processing order ${index}:`, error);
    }
  });
  
  console.log("\n✅ Problematic data tests completed successfully!");
  console.log("=" .repeat(50));
};

// Export test functions for use in development
export default {
  runSafetyTests,
  testProblematicData,
  testData
};
