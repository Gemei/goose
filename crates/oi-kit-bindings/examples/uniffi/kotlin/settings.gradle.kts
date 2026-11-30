pluginManagement {
    repositories {
        gradlePluginPortal()
        mavenCentral()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        mavenLocal()
        mavenCentral()
    }
}

rootProject.name = "oi-kit-kotlin-smoke-test"

// Resolve org.oi-kit:oi-kit from the in-repo Maven project. Maven Central
// lags the Cargo.toml version, so unpublished versions still resolve.
includeBuild("../../../maven") {
    dependencySubstitution {
        substitute(module("org.oi-kit:oi-kit")).using(project(":"))
    }
}
