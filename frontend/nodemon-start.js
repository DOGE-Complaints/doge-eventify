const nodemon = require('nodemon');

nodemon({
  script: 'server/index.js',
  watch: ['nodemon.json', 'src/shared/*.js', 'src/routes.js', 'server/*'],
});

nodemon
  .on('start', function() {
    console.log('Nodemon has started');
  })
  .on('quit', function() {
    console.log('Nodemon has quit');
    process.exit();
  })
  .on('restart', function(files) {
    console.log('Nodemon restarted due to: ', files);
  });
