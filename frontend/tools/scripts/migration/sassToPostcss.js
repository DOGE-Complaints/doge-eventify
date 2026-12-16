const postcss = require('postcss');
const map = require('map-stream');
const vfs = require('vinyl-fs');
const scss = require('postcss-scss');
const _ = require('lodash');

const migrationPlugin = postcss.plugin('sass-to-postcss-migration', function() {
  return function(root) {
    // Migrate color to evtcolor
    const oldColorFnRegexp = /^color\((green|purple|orange|blue|pink|yellow|red|gray)/;
    const newColorFnRegexp = /^evtcolor\((green|purple|orange|blue|pink|yellow|red|gray)/;
    root.walkDecls(decl => {
      if (
        oldColorFnRegexp.test(decl.value) &&
        !newColorFnRegexp.test(decl.value)
      ) {
        console.log(
          `[Transform] color to evtcolor in ${decl.source.input.from} L${
            decl.source.start.line
          }:${decl.source.start.column}`,
        );
        decl.value = _.replace(decl.value, 'color(', 'evtcolor(');
      }
    });

    // Migrate media mixin to media with custom media
    root.walkAtRules(rule => {
      if (rule.name === 'include' && /media/.test(rule.params)) {
        const args = rule.params.match(/\(([^)]+)\)/)[1];
        const [mqAlias, boundsParam] = _.split(args, ',').map(_.trim);

        if (['xs', 'sm', 'md', 'lg'].includes(mqAlias)) {
          let newParams = `--${mqAlias}`;
          if (boundsParam === 'min' || boundsParam === 'max') {
            newParams = `${newParams}-${boundsParam}`;
          }
          console.log(
            `[Transform] media mixin in ${
              rule.source.input.from
            } L${rule.source.start.line}:${rule.source.start.column}`,
          );
          rule.name = 'media';
          rule.params = `(${newParams})`;
        }
      }
    });
  };
});

const transformFile = function(file, cb) {
  const css = file.contents.toString();

  migrationPlugin
    .process(css, {
      from: file.path,
      to: file.path,
      parser: scss,
      syntax: scss,
    })
    .then(result => {
      if (result.css !== css) {
        const origContents = file.contents;
        file.contents = Buffer.from(result.css, 'utf8');
        console.log('Transformed ', file.path);
        cb(null, file);
      } else {
        cb(null, file);
      }
    })
    .catch(err => {
      cb(null, file);
    });
};

vfs
  .src(['./src/**/*.scss'])
  .pipe(map(transformFile))
  .pipe(vfs.dest('./src'));
