---
title: Setting up a Jekyll blog on Windows
description: Creating a Jekyll blog on GitHub Pages and setting up Windows so you can preview it before you push.
date: 2016-12-01 04:02:00 +0900
updated: 2026-12-25
tags: [blog, windows]
ref: jekyll-on-windows
original: https://zenoahn.tistory.com/26
---

I was looking for a blog platform where I could write comfortably in Markdown, and I found Jekyll. I liked its simple design. The documentation is mostly about macOS, so here is what I went through on Windows.

## 1. Create a repository on GitHub

I forked [jekyll-now](https://github.com/barryclark/jekyll-now) and renamed the repository to `<username>.github.io`. Once it is renamed, the blog is up at `https://<username>.github.io`. There is nothing to install, so this is the fastest way to start.

## 2. Preview on your own computer before you push

Pushing and waiting for every post was a nuisance, so I looked for a way to preview locally.

### Install Ruby

From [RubyInstaller](https://rubyinstaller.org/downloads/), download a version marked **WITH DEVKIT**. During setup, turn on **Add Ruby executables to your PATH**. In the `ridk install` window that opens at the end, press `Enter` to accept the defaults.

> When I first wrote this in 2016, you had to download the DevKit separately, hook it up with `ruby dk.rb init` and `ruby dk.rb install`, and even install Python and Pygments for syntax highlighting. None of that is needed now. The DevKit is installed together with Ruby, and highlighting is done by Rouge, which comes with Jekyll.
{: .note}

### Install and run Jekyll

`gem` is Ruby's package manager, and `bundler` is a tool that gives each project the package versions it needs. Open a new command window and run these.

```bat
gem install bundler
git clone https://github.com/<username>/<username>.github.io.git
cd <username>.github.io
```

If the repository has no `Gemfile`, create one. With `github-pages` you get the same versions GitHub uses, so you are less likely to have a site that works on your computer and breaks once you push it.

```ruby
source "https://rubygems.org"
gem "github-pages", group: :jekyll_plugins
gem "tzinfo-data", platforms: [:windows]
```

```bat
bundle install
bundle exec jekyll serve
```

Open `http://127.0.0.1:4000` in a web browser to see the blog. Saving a file triggers a rebuild, and refreshing the page shows the change.

### Common errors

| Message | Fix |
| --- | --- |
| `cannot load such file -- webrick` | Ruby 3.0 and later no longer include webrick. Run `bundle add webrick` |
| A plugin can't be found | Add it to the `Gemfile` and run `bundle install` |
| `TZInfo::DataSourceNotFound` | Check that the `Gemfile` has the `tzinfo-data` line shown above |
| Encoding error in a file with non-ASCII text | Run `chcp 65001` in the command window and try again |

## What I think after using it

Writing in Markdown really is comfortable. On the other hand, you have to manage the image files for each post yourself, and I needed some time to get used to the templates. If you give each post its own folder, such as `images/<post-name>/`, images are easy to find later. That is how this blog does it now.

Reference: [Jekyll documentation, Installation on Windows](https://jekyllrb.com/docs/installation/windows/)
