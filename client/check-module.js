try {
    require.resolve('@tanstack/react-query');
    console.log('Module resolved successfully');
} catch (e) {
    console.error('Module failed to resolve:', e.message);
    process.exit(1);
}
